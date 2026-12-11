'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActionArea from '@mui/material/CardActionArea';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import BedOutlinedIcon from '@mui/icons-material/BedOutlined';
import SquareFootOutlinedIcon from '@mui/icons-material/SquareFootOutlined';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import { formatINR, formatArea } from '@/lib/formatters';
import { PurposeBadge, CategoryBadge, EvidenceBadge } from '@/components/feedback/StatusBadge';

export default function PropertyCard({ property, onSaveToggle }) {
  const [isSaved, setIsSaved] = useState(Boolean(property.isSaved));

  const handleFavoriteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const nextSaved = !isSaved;
    setIsSaved(nextSaved);
    if (onSaveToggle) {
      onSaveToggle(property.id, nextSaved);
    }
  };

  const coverImage =
    property.media?.find((m) => m.isCover)?.url ||
    property.media?.[0]?.url ||
    '/placeholder-property.jpg';

  const bedrooms = property.features?.bedrooms;
  const area = property.builtUpArea || property.carpetArea || property.plotArea;
  const areaUnit = property.areaUnit || 'SQ_FT';
  const parking = property.features?.parkingSpaces;

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 3,
        overflow: 'hidden',
        border: '1px solid',
        borderColor: 'divider',
        transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 24px -10px rgba(0, 0, 0, 0.1)',
        },
      }}
    >
      <Box sx={{ position: 'relative' }}>
        {/* Thumbnail Image with fallback pattern */}
        <Link href={`/properties/${property.slug}`} style={{ textDecoration: 'none', display: 'block' }}>
          <Box
            sx={{
              height: 220,
              bgcolor: '#EAE6DF',
              backgroundImage: `url(${coverImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              position: 'relative',
            }}
          >
            {/* Subtle gradient overlay at bottom for readability */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: 60,
                background: 'linear-gradient(to top, rgba(0,0,0,0.5), transparent)',
              }}
            />
          </Box>
        </Link>

        {/* Top Floating Badges */}
        <Box
          sx={{
            position: 'absolute',
            top: 12,
            left: 12,
            display: 'flex',
            gap: 0.75,
            zIndex: 1,
          }}
        >
          <PurposeBadge purpose={property.purpose} />
          <CategoryBadge category={property.category} />
        </Box>

        {/* Save/Favorite Heart Button */}
        <IconButton
          onClick={handleFavoriteClick}
          aria-label={isSaved ? 'Remove from saved properties' : 'Save property'}
          sx={{
            position: 'absolute',
            top: 10,
            right: 10,
            bgcolor: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(4px)',
            color: isSaved ? 'error.main' : 'text.secondary',
            '&:hover': { bgcolor: 'white' },
            width: 36,
            height: 36,
            zIndex: 2,
          }}
        >
          {isSaved ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
        </IconButton>

        {/* Evidence / Demo pill */}
        <Box sx={{ position: 'absolute', bottom: 10, left: 12, zIndex: 1 }}>
          <EvidenceBadge
            hasRera={Boolean(property.reraReference)}
            isDemo={Boolean(property.isDemo)}
            source={property.source}
          />
        </Box>
      </Box>

      {/* Card Content Details */}
      <Link href={`/properties/${property.slug}`} style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexGrow: 1, width: '100%' }}>
        <CardActionArea
          sx={{ flexGrow: 1, p: 2.5, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: '100%' }}
        >
        <CardContent sx={{ p: 0, width: '100%' }}>
          {/* Price Header */}
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 0.75 }}>
            <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main' }}>
              {formatINR(property.price)}
            </Typography>
            {property.purpose === 'RENT' && (
              <Typography variant="caption" color="text.secondary">
                / month
              </Typography>
            )}
            {property.priceNegotiable && (
              <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', ml: 'auto' }}>
                Negotiable
              </Typography>
            )}
          </Box>

          {/* Title */}
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 700,
              lineHeight: 1.3,
              mb: 1,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              minHeight: '2.6em',
            }}
          >
            {property.title}
          </Typography>

          {/* Location */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', mb: 2 }}>
            <LocationOnOutlinedIcon sx={{ fontSize: 16, color: 'primary.light', flexShrink: 0 }} />
            <Typography variant="body2" noWrap sx={{ fontSize: '0.8125rem' }}>
              {property.address?.locality
                ? `${property.address.locality}, ${property.address.city}`
                : property.address?.city || 'India'}
            </Typography>
          </Box>

          {/* Key Facts Row */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              pt: 1.5,
              borderTop: 1,
              borderColor: 'divider',
              color: 'text.secondary',
            }}
          >
            {bedrooms && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <BedOutlinedIcon sx={{ fontSize: 18 }} />
                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                  {bedrooms} BHK
                </Typography>
              </Box>
            )}

            {area && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <SquareFootOutlinedIcon sx={{ fontSize: 18 }} />
                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                  {formatArea(area, areaUnit)}
                </Typography>
              </Box>
            )}

            {parking > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <DirectionsCarOutlinedIcon sx={{ fontSize: 18 }} />
                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                  {parking} Park
                </Typography>
              </Box>
            )}
          </Box>
        </CardContent>
      </CardActionArea>
      </Link>
    </Card>
  );
}
