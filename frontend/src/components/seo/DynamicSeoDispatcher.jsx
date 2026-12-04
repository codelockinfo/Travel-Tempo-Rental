import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader } from '../common/Loader';
import { PageContainer } from '../layout/PageContainer';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { resolveSeoPathApi } from '../../services/seoService';
import { SeoLandingPage } from '../../pages/SeoLandingPage/SeoLandingPage';
import { TempoDetails } from '../../pages/TempoDetails/TempoDetails';

const PROGRAMMATIC_KINDS = new Set([
  'VEHICLE_CATEGORY',
  'STATE',
  'CITY',
  'AREA',
  'STATE_VEHICLE',
  'CITY_VEHICLE',
  'AREA_VEHICLE',
]);

export function DynamicSeoDispatcher() {
  const { pathname } = useLocation();
  const { setPageSeoLocation } = useAppContext();

  const [loading, setLoading] = useState(true);
  const [resolved, setResolved] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    resolveSeoPathApi(pathname)
      .then((res) => {
        if (!active) return;
        setResolved(res?.data || { kind: 'NOT_FOUND' });
      })
      .catch(() => {
        if (!active) return;
        setResolved({ kind: 'NOT_FOUND' });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (
      resolved?.location &&
      (PROGRAMMATIC_KINDS.has(resolved.kind) || resolved.kind === 'VEHICLE')
    ) {
      setPageSeoLocation({
        stateSlug: resolved.location.state?.slug || '',
        stateName: resolved.location.state?.name || '',
        citySlug: resolved.location.city?.slug || '',
        cityName: resolved.location.city?.name || '',
        areaSlug: resolved.location.area?.slug || '',
        areaName: resolved.location.area?.name || '',
      });
    } else {
      setPageSeoLocation(null);
    }

    return () => setPageSeoLocation(null);
  }, [resolved, setPageSeoLocation]);

  if (loading) {
    return (
      <PageContainer title="Discover Vehicles">
        <div className="py-16">
          <Loader label="Loading verified vehicles and local operators..." />
        </div>
      </PageContainer>
    );
  }

  if (resolved?.redirectTo && resolved.redirectTo !== pathname) {
    return <Navigate replace to={resolved.redirectTo} />;
  }

  if (resolved?.kind === 'VEHICLE' && resolved?.vehicle) {
    return <TempoDetails vehicleOverride={resolved.vehicle} />;
  }

  if (resolved?.kind && PROGRAMMATIC_KINDS.has(resolved.kind)) {
    return <SeoLandingPage seoResolution={resolved} />;
  }

  return <Navigate replace to={ROUTES.HOME} />;
}
