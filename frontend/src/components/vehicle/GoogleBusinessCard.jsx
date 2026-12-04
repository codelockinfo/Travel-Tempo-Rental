import { ExternalLink, MapPin, Phone, Star, Store } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getGooglePlacePhotoUrl } from '../../services/tempoSearchService';
import { formatPhoneLink } from '../../utils/formatters';
import { Button } from '../common/Button';
export function GoogleBusinessCard({ business }) {
  const { t } = useTranslation();
  const photoUrl = getGooglePlacePhotoUrl(business.photoName);

  return (
    <article className="flex items-stretch gap-3 rounded-2xl border border-border-light bg-white p-2.5 shadow-sm">
      <div className="flex h-[100px] w-[96px] min-w-[96px] min-[360px]:h-[108px] min-[360px]:w-[110px] min-[360px]:min-w-[110px] items-center justify-center overflow-hidden rounded-xl bg-gray-100">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={business.businessName}
            className="h-full w-full object-cover"
          />
        ) : (
          <Store size={28} className="text-gray-400" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1">
        <div className="flex items-center justify-between gap-1">
          {business.rating !== null ? (
            <div className="inline-flex items-center gap-1 text-xs text-muted">
              <Star size={13} fill="#FFB900" color="#FFB900" />
              <span className="font-bold text-secondary">{Number(business.rating).toFixed(1)}</span>
              {business.reviewCount !== null && <span>({business.reviewCount})</span>}
            </div>
          ) : (
            <span />
          )}
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
            Google Places
          </span>
        </div>

        <h3 className="truncate text-[13px] font-bold text-secondary">
          {business.businessName}
        </h3>

        {business.address && (
          <div className="flex items-start gap-1 text-[11px] text-muted">
            <MapPin size={12} className="mt-0.5 shrink-0 text-muted" />
            <span className="line-clamp-2">
              {business.distanceKm !== null ? `${business.distanceKm} km · ` : ''}
              {business.address}
            </span>
          </div>
        )}

        <div className="mt-1 flex items-center gap-2">
          {business.phoneNumber && (
            <a href={formatPhoneLink(business.phoneNumber)} className="flex-1">
              <Button variant="primary" size="sm" fullWidth icon={<Phone size={13} />}>
                {t('common.call')}
              </Button>
            </a>
          )}
          {business.googleMapsUri && (
            <a
              href={business.googleMapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className={business.phoneNumber ? '' : 'flex-1'}
            >
              <Button
                variant="outline"
                size="sm"
                fullWidth={!business.phoneNumber}
                icon={<ExternalLink size={13} />}
              >
                {t('common.maps')}
              </Button>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
