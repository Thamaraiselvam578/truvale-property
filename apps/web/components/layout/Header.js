'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Container from '@mui/material/Container';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import MenuIcon from '@mui/icons-material/Menu';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import TerrainIcon from '@mui/icons-material/Terrain';
import { useAuth } from '@/components/providers/AuthProvider';

const NAV_ITEMS = [
  { label: 'Browse Land', href: '/properties' },
  { label: 'Agricultural & Farm', href: '/properties?category=LAND_AGRICULTURAL' },
  { label: 'Residential Layouts', href: '/properties?category=PLOT_RESIDENTIAL' },
  { label: 'Commercial Plots', href: '/properties?category=PLOT_COMMERCIAL' },
];

export default function Header() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorElUser, setAnchorElUser] = useState(null);

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleLogout = async () => {
    handleCloseUserMenu();
    await logout();
    router.push('/');
  };

  const handleDrawerToggle = () => {
    setMobileOpen((prev) => !prev);
  };

  return (
    <AppBar position="sticky" sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 72 }, gap: 2 }}>
          {/* Mobile Menu Icon */}
          <IconButton
            color="inherit"
            aria-label="open navigation menu"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ display: { md: 'none' }, color: 'text.primary' }}
          >
            <MenuIcon />
          </IconButton>

          {/* Truevale Brand Logo */}
          <Link
            href="/"
            style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', marginRight: 24 }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '1.25rem',
                  boxShadow: '0 2px 8px rgba(46, 125, 50, 0.3)',
                }}
              >
                <TerrainIcon sx={{ fontSize: 22 }} />
              </Box>
              <Box>
                <Typography
                  variant="h6"
                  noWrap
                  sx={{
                    fontWeight: 900,
                    letterSpacing: '-0.03em',
                    color: '#1b5e20',
                    lineHeight: 1.1,
                    fontSize: '1.25rem',
                  }}
                >
                  Truevale
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: 'text.secondary', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.05em' }}
                >
                  LAND EXCHANGE
                </Typography>
              </Box>
            </Box>
          </Link>

          {/* Desktop Navigation */}
          <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, gap: 1 }}>
            {NAV_ITEMS.map((item) => (
              <Link key={item.label} href={item.href} style={{ textDecoration: 'none' }}>
                <Button
                  sx={{
                    color: 'text.primary',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    px: 1.5,
                    borderRadius: 2,
                    '&:hover': { color: '#1b5e20', bgcolor: 'rgba(46, 125, 50, 0.06)' },
                  }}
                >
                  {item.label}
                </Button>
              </Link>
            ))}
          </Box>

          {/* Right Action CTAs */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, ml: 'auto' }}>
            {/* Post Land / Owner CTA */}
            <Link href="/dashboard/properties/new" style={{ textDecoration: 'none' }}>
              <Button
                variant="contained"
                startIcon={<AddCircleOutlineIcon />}
                sx={{
                  display: { xs: 'none', sm: 'inline-flex' },
                  borderRadius: 6,
                  px: 2.25,
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #144918 0%, #225e25 100%)',
                  },
                }}
              >
                Post Land
                <Chip
                  label="OWNER"
                  size="small"
                  sx={{
                    ml: 1,
                    height: 18,
                    fontSize: '0.625rem',
                    bgcolor: 'rgba(255,255,255,0.2)',
                    color: 'white',
                    fontWeight: 800,
                  }}
                />
              </Button>
            </Link>

            {/* Auth Menu / Sign In */}
            {user ? (
              <Box sx={{ flexGrow: 0 }}>
                <Tooltip title="Open account menu">
                  <IconButton
                    onClick={handleOpenUserMenu}
                    aria-label="User account menu"
                    sx={{ p: 0.5, border: '1px solid', borderColor: 'divider' }}
                  >
                    <Avatar
                      sx={{
                        width: 36,
                        height: 36,
                        bgcolor: '#1b5e20',
                        fontSize: '0.875rem',
                        fontWeight: 700,
                      }}
                    >
                      {user.profile?.displayName ? user.profile.displayName[0].toUpperCase() : 'U'}
                    </Avatar>
                  </IconButton>
                </Tooltip>
                <Menu
                  sx={{ mt: '45px' }}
                  id="menu-appbar"
                  anchorEl={anchorElUser}
                  anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                  keepMounted
                  transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                  open={Boolean(anchorElUser)}
                  onClose={handleCloseUserMenu}
                >
                  <Box sx={{ px: 2, py: 1.5, minWidth: 200 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {user.profile?.displayName || 'Truevale User'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block">
                      {user.phone || user.email}
                    </Typography>
                    <Chip
                      label={user.role === 'OWNER' ? 'LAND OWNER' : user.role.replace('_', ' ')}
                      size="small"
                      color="success"
                      variant="outlined"
                      sx={{ mt: 0.5, height: 20, fontSize: '0.65rem', fontWeight: 700 }}
                    />
                  </Box>
                  <Divider />
                  <Link
                    href={user.role === 'ADMIN' || user.role === 'MODERATOR' ? '/admin' : '/dashboard'}
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <MenuItem onClick={handleCloseUserMenu} sx={{ fontWeight: 600 }}>
                      {user.role === 'ADMIN' || user.role === 'MODERATOR' ? 'Admin Dashboard' : 'Dashboard'}
                    </MenuItem>
                  </Link>
                  <Link href="/dashboard/properties" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <MenuItem onClick={handleCloseUserMenu}>My Land Listings</MenuItem>
                  </Link>
                  <Link href="/dashboard/enquiries" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <MenuItem onClick={handleCloseUserMenu}>Buyer Enquiries</MenuItem>
                  </Link>
                  <Link href="/dashboard/saved" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <MenuItem onClick={handleCloseUserMenu}>Saved Parcels</MenuItem>
                  </Link>
                  <Link href="/dashboard/visits" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <MenuItem onClick={handleCloseUserMenu}>Site Inspection Visits</MenuItem>
                  </Link>
                  {(user.role === 'ADMIN' || user.role === 'MODERATOR') && (
                    <Link href="/admin" style={{ textDecoration: 'none', color: 'inherit' }}>
                      <MenuItem onClick={handleCloseUserMenu} sx={{ color: 'warning.dark', fontWeight: 700 }}>
                        Admin Moderation Desk
                      </MenuItem>
                    </Link>
                  )}
                  <Divider />
                  <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                    Sign Out
                  </MenuItem>
                </Menu>
              </Box>
            ) : (
              <Link href="/auth/sign-in" style={{ textDecoration: 'none' }}>
                <Button
                  variant="outlined"
                  color="primary"
                  startIcon={<PersonOutlineIcon />}
                  sx={{ borderRadius: 6, px: 2.5, fontSize: '0.875rem', fontWeight: 700 }}
                >
                  Login
                </Button>
              </Link>
            )}
          </Box>
        </Toolbar>
      </Container>

      {/* Mobile Navigation Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 280, p: 2 },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, px: 1 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 1,
              bgcolor: '#1b5e20',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
            }}
          >
            <TerrainIcon sx={{ fontSize: 18 }} />
          </Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1b5e20' }}>
            Truevale
          </Typography>
        </Box>
        <Divider sx={{ mb: 2 }} />
        <List>
          {NAV_ITEMS.map((item) => (
            <ListItem key={item.label} disablePadding>
              <Link href={item.href} style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}>
                <ListItemButton onClick={handleDrawerToggle} sx={{ borderRadius: 1.5, mb: 0.5 }}>
                  <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 500 }} />
                </ListItemButton>
              </Link>
            </ListItem>
          ))}
        </List>
        <Divider sx={{ my: 2 }} />
        <Box sx={{ px: 1 }}>
          <Link href="/dashboard/properties/new" style={{ textDecoration: 'none', display: 'block', marginBottom: 12 }}>
            <Button
              variant="contained"
              fullWidth
              startIcon={<AddCircleOutlineIcon />}
              onClick={handleDrawerToggle}
              sx={{ borderRadius: 2, bgcolor: '#1b5e20', fontWeight: 700 }}
            >
              Post Land Listing
            </Button>
          </Link>
          {!user && (
            <Link href="/auth/sign-in" style={{ textDecoration: 'none', display: 'block' }}>
              <Button
                variant="outlined"
                color="primary"
                fullWidth
                onClick={handleDrawerToggle}
                sx={{ borderRadius: 2, fontWeight: 700 }}
              >
                Login
              </Button>
            </Link>
          )}
        </Box>
      </Drawer>
    </AppBar>
  );
}
