import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { getFooterContextApi } from '../../services/seoService';

export function ExploreOptionsFooter({ onNavigate }) {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const { pageSeoLocation, selectedLocation } = useAppContext();
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    const params = pageSeoLocation
      ? {
          stateSlug: pageSeoLocation.stateSlug || '',
          citySlug: pageSeoLocation.citySlug || '',
          areaSlug: pageSeoLocation.areaSlug || '',
          visitorState: selectedLocation?.state || '',
          visitorCity: selectedLocation?.city || '',
          visitorArea: selectedLocation?.area || '',
          scope: isHome ? 'home' : 'detail',
        }
      : {
          visitorState: selectedLocation?.state || '',
          visitorCity: selectedLocation?.city || '',
          visitorArea: selectedLocation?.area || '',
          scope: isHome ? 'home' : 'detail',
        };

    getFooterContextApi(params)
      .then((res) => {
        if (active) setData(res?.data || null);
      })
      .catch(() => {
        if (active) setData(null);
      });

    return () => {
      active = false;
    };
  }, [
    isHome,
    pageSeoLocation?.stateSlug,
    pageSeoLocation?.citySlug,
    pageSeoLocation?.areaSlug,
    selectedLocation?.state,
    selectedLocation?.city,
    selectedLocation?.area,
  ]);

  const sections = data?.sections || [];
  if (!data || data.enabled === false || !sections.length) {
    return null;
  }

  return (
    <div
      aria-label="Explore vehicle rental and location options"
      className="mb-6 border-t border-white/10 pt-5"
    >
      {data.heading && (
        <div className="mb-3 text-xs font-extrabold uppercase tracking-wider text-primary">
          {data.heading}
        </div>
      )}
      <div className="flex flex-col gap-3.5">
        {sections.map((section) => (
          <div key={section.key}>
            <div className="mb-1 text-[12.5px] font-bold tracking-wide text-white">
              {section.title}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] leading-relaxed text-gray-400">
              {section.items.map((item, idx) => (
                <span
                  key={`${section.key}-${item.url}-${idx}`}
                  className="inline-flex items-center"
                >
                  <Link
                    to={item.url}
                    onClick={onNavigate}
                    className="text-gray-300 transition hover:text-primary hover:underline"
                  >
                    {item.label}
                  </Link>
                  {idx < section.items.length - 1 && (
                    <span aria-hidden="true" className="ml-2 text-neutral-600">
                      |
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
