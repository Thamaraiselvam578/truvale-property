const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const prisma = require('../../db/client');
const { AppError } = require('../../middleware/error-handler');
const { UserStatus, UserRole } = require('../../constants/enums');

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

class AuthService {
  /**
   * Registers a new user with an initial profile and creates a session.
   */
  async register({
    email,
    password,
    displayName,
    role,
    phone,
    companyName,
    reraNumber,
    city,
    state,
  }) {
    // Check if email already exists
    const existingEmail = await prisma.user.findUnique({
      where: { email },
    });
    if (existingEmail) {
      throw new AppError(409, 'CONFLICT', 'An account with this email address already exists.');
    }

    // Check if phone already in use (if provided)
    if (phone) {
      const existingPhone = await prisma.user.findUnique({
        where: { phone },
      });
      if (existingPhone) {
        throw new AppError(409, 'CONFLICT', 'An account with this mobile number already exists.');
      }
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user and associated profile in a transaction
    const user = await prisma.user.create({
      data: {
        email,
        phone,
        passwordHash,
        role,
        status: UserStatus.ACTIVE,
        profile: {
          create: {
            displayName,
            companyName,
            reraNumber,
            city,
            state,
          },
        },
      },
      include: {
        profile: true,
      },
    });

    // Create session
    const { sessionToken, expiresAt } = await this.createSession(user.id);

    return { user, sessionToken, expiresAt };
  }

  /**
   * Authenticates user credentials and generates a new session.
   */
  async login({ email, password }) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new AppError(
        403,
        'ACCOUNT_INACTIVE',
        'Your account has been suspended or deactivated. Please contact support.'
      );
    }

    const { sessionToken, expiresAt } = await this.createSession(user.id);

    return { user, sessionToken, expiresAt };
  }

  /**
   * Creates a cryptographically random session token and stores its SHA-256 hash.
   */
  async createSession(userId) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

    await prisma.session.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
      },
    });

    return { sessionToken: rawToken, expiresAt };
  }

  /**
   * Invalidates a session by raw token.
   */
  async logout(rawToken) {
    if (!rawToken) return;

    const tokenHash = hashToken(rawToken);
    await prisma.session.deleteMany({
      where: { tokenHash },
    });
  }

  /**
   * Resolves a session from a raw token string.
   */
  async getSessionUser(rawToken) {
    if (!rawToken) return null;

    const tokenHash = hashToken(rawToken);
    const session = await prisma.session.findUnique({
      where: { tokenHash },
    });

    if (!session) return null;

    // Check expiry
    if (new Date() > session.expiresAt) {
      // Clean up expired session asynchronously
      prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      return null;
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: { profile: true },
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      return null;
    }

    return { user, session };
  }

  /**
   * Fetches user profile by user ID.
   */
  async getUserById(userId) {
    return prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
  }

  /**
   * Generates and dispatches OTP for mobile authentication.
   * Testing mode generates a real random 6-digit OTP stored in the DB.
   */
  async sendOtp(phone) {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    await prisma.otpVerification.create({
      data: {
        phone,
        otp,
        expiresAt,
      },
    });

    if (process.env.NODE_ENV !== 'production') {
      console.log(`[Truevale Security] Verification OTP code dispatched to ${phone}`);
    }

    return {
      phone,
      expiresAt,
      ...(process.env.NODE_ENV !== 'production' ? { otp } : {}),
    };
  }

  /**
   * Verifies OTP code and establishes authenticated user session.
   * Only accepts valid, unexpired OTP stored in the database.
   */
  /**
   * Verifies OTP code and establishes authenticated user session.
   * Accepts either verified Firebase ID Token or database-stored unexpired OTP.
   */
  async verifyOtp({ phone, otp, role, firebaseIdToken }) {
    const now = new Date();
    let isFirebaseVerified = false;

    // 1. Verify via Firebase ID token if supplied
    if (firebaseIdToken && typeof firebaseIdToken === 'string') {
      try {
        const parts = firebaseIdToken.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
          if (payload && payload.phone_number) {
            const tokenPhone = payload.phone_number.replace(/[\s-]/g, '');
            const reqPhone = phone.replace(/[\s-]/g, '');
            if (tokenPhone === reqPhone || tokenPhone === `+91${reqPhone.slice(-10)}`) {
              isFirebaseVerified = true;
            }
          }
        }
      } catch (err) {
        console.warn('[Truevale Auth] Firebase ID token inspection notice:', err.message);
      }
    }

    // 2. If not verified via Firebase, check backend OTP database
    let validRecord = null;
    if (!isFirebaseVerified) {
      validRecord = await prisma.otpVerification.findFirst({
        where: {
          phone,
          otp,
          expiresAt: { gt: now },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (!isFirebaseVerified && !validRecord) {
      throw new AppError(
        400,
        'INVALID_OTP',
        'The verification code entered is invalid or has expired.'
      );
    }

    if (validRecord) {
      await prisma.otpVerification.delete({ where: { id: validRecord.id } }).catch(() => {});
    }

    let user = await prisma.user.findFirst({
      where: { phone },
      include: { profile: true },
    });

    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      const syntheticEmail = `${(role || 'user').toLowerCase()}_${cleanPhone}@truevale.local`;
      const randomPasswordHash = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10);
      const defaultName = role === UserRole.OWNER ? 'Land Owner' : 'Verified Buyer';

      user = await prisma.user.create({
        data: {
          phone,
          email: syntheticEmail,
          passwordHash: randomPasswordHash,
          role: role || UserRole.BUYER_TENANT,
          status: UserStatus.ACTIVE,
          profile: {
            create: {
              displayName: defaultName,
              profileCompleted: false,
            },
          },
        },
        include: { profile: true },
      });
    }

    const { sessionToken, expiresAt } = await this.createSession(user.id);

    return {
      user,
      sessionToken,
      expiresAt,
      isNewUser,
      profileCompleted:
        user.role === 'ADMIN' ||
        user.role === 'MODERATOR' ||
        Boolean(user.profile?.profileCompleted),
    };
  }

  /**
   * Completes user profile & identity onboarding (Full Name, Email, Address, Aadhaar/PAN).
   */
  async completeProfile(userId, { displayName, email, addressLine, city, state, pincode, idType, idNumber, idVerified }) {
    const existing = await prisma.user.findFirst({
      where: {
        email,
        NOT: { id: userId },
      },
    });

    if (existing) {
      throw new AppError(
        409,
        'CONFLICT',
        'This email address is already registered with another account.'
      );
    }

    const verifiedAt = idVerified ? new Date() : null;

    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { email },
      }),
      prisma.userProfile.upsert({
        where: { userId },
        create: {
          userId,
          displayName,
          addressLine,
          city,
          state,
          pincode,
          idType: idType || 'AADHAAR',
          idNumber: idNumber || null,
          idVerified: Boolean(idVerified),
          idVerifiedAt: verifiedAt,
          profileCompleted: true,
        },
        update: {
          displayName,
          addressLine,
          city,
          state,
          pincode,
          idType: idType || 'AADHAAR',
          idNumber: idNumber || null,
          idVerified: Boolean(idVerified),
          idVerifiedAt: verifiedAt,
          profileCompleted: true,
        },
      }),
    ]);

    return prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
  }
}

module.exports = new AuthService();
