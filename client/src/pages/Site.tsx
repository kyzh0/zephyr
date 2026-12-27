import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import {
  AlertCircleIcon,
  TriangleAlertIcon,
  Radio,
  PlaneLanding,
  ArrowLeft,
  ChevronRightIcon,
  ChevronDown,
  ExternalLink,
  Link2
} from 'lucide-react';

import SEO from '@/components/SEO';
import { ImageCarousel } from '@/components/ui/image-carousel';
import { WebcamPreview } from '@/components/webcam/WebcamPreview';
import { WindCompass } from '@/components/station';
import { StationPreview } from '@/components/station/StationPreview';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { WindyForecastLink } from '@/components/WindyForecastLink';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle
} from '@/components/ui/item';

import { getButtonStyle, getIconStyle } from '@/lib/utils';
import { ApiError } from '@/services/api-error';
import { focusDialogContent, useDetailClose } from '@/hooks/useDetailClose';
import { useAppStore } from '@/store';
import { useIsMobile, useNearbyWebcams, useNearbyStations, useSite } from '@/hooks';

const isStandalone =
  typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches;

export default function Site() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const closeDetails = useDetailClose();
  const isMobile = useIsMobile();
  const flyingMode = useAppStore((s) => s.flyingMode);
  const [webcamsOpen, setWebcamsOpen] = useState(false);
  const [stationsOpen, setStationsOpen] = useState(false);
  const [linksOpen, setLinksOpen] = useState(false);

  const { site, isLoading, error } = useSite(id);

  const { data: nearbyWebcamData } = useNearbyWebcams({
    lon: site?.location.coordinates[0] ?? 0,
    lat: site?.location.coordinates[1] ?? 0
  });

  const { data: nearbyStationData } = useNearbyStations({
    lon: site?.location.coordinates[0] ?? 0,
    lat: site?.location.coordinates[1] ?? 0
  });

  // Navigate back if site not found
  useEffect(() => {
    if (error instanceof ApiError && error.status === 404) navigate('/', { replace: true });
  }, [error, navigate]);

  // Shared header content
  const headerContent = isLoading ? (
    <Skeleton className="h-7 w-48 mx-auto" />
  ) : (
    <div className="grid grid-cols-1">
      <span className="text-lg sm:text-xl font-semibold leading-tight">{site?.name}</span>

      {site && (
        <div className="flex items-center gap-4 font-thin text-[10px] sm:text-xs">
          <a
            className="text-blue-600"
            href={`https://www.google.com/maps/place/${site?.location.coordinates[1]},${site?.location.coordinates[0]}`}
            target="_blank"
          >
            Open in Google Maps
          </a>
          <span>{site.elevation}m</span>
          <WindyForecastLink coordinates={site.location.coordinates} variant="link" />
        </div>
      )}
    </div>
  );

  // Shared body content
  const bodyContent = (
    <>
      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : site ? (
        <div className="space-y-2">
          {/* Notices */}
          {site.mandatoryNotices && (
            <Alert variant="destructive" className="py-2">
              <AlertCircleIcon />
              <AlertDescription className="text-sm text-muted-foreground whitespace-pre-wrap">
                {site.mandatoryNotices}
              </AlertDescription>
            </Alert>
          )}

          {/* Site Guide */}
          {site.siteGuideUrl && (
            <Item variant="outline" size="sm" asChild className="py-2">
              <a href={site.siteGuideUrl} target="_blank" rel="noreferrer">
                <ItemMedia>
                  <ExternalLink className="h-4 w-4" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>View the official site guide.</ItemTitle>
                  <ItemDescription>For current information</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <ChevronRightIcon className="size-4" />
                </ItemActions>
              </a>
            </Item>
          )}

          {/* Hazards */}
          {site.hazards && (
            <Alert className="py-2 text-orange-600">
              <TriangleAlertIcon />
              <AlertDescription className="text-sm text-orange-600 whitespace-pre-wrap">
                {site.hazards}
              </AlertDescription>
            </Alert>
          )}

          {/* Radio Frequency */}
          {site.radioFrequency && (
            <Alert className="py-2 text-muted-foreground">
              <Radio />
              <AlertDescription className="text-sm text-muted-foreground whitespace-pre-wrap">
                {site.radioFrequency}
              </AlertDescription>
            </Alert>
          )}

          {/* Landing */}
          {site.landings && site.landings.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {site.landings.map((l) => (
                <Item
                  key={l.landingId}
                  variant="outline"
                  size="sm"
                  asChild
                  className="py-2 flex-1 basis-1/3 sm:basis-1/4 min-w-0"
                >
                  <Link to={`/landings/${l.landingId}`}>
                    <ItemMedia>
                      <PlaneLanding className="h-4 w-4" />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{l.landingName}</ItemTitle>
                    </ItemContent>
                    <ItemActions>
                      <ChevronRightIcon className="size-4" />
                    </ItemActions>
                  </Link>
                </Item>
              ))}
            </div>
          )}

          {/* Description */}
          {site.description && (
            <div className="my-4">
              <p className="text-sm whitespace-pre-wrap">{site.description}</p>
            </div>
          )}

          {/* Access */}
          {site.access && (
            <div className="mb-4">
              <h3 className="font-semibold text-sm mb-1">Access</h3>
              <p className="text-sm whitespace-pre-wrap">{site.access}</p>
            </div>
          )}

          {/* Photos */}
          {site?.images && site.images.length > 0 && (
            <ImageCarousel
              images={site.images.map((img) => ({
                url: `${import.meta.env.VITE_FILE_SERVER_PREFIX}/${img.url}`,
                label: img.caption || undefined
              }))}
              fit="contain"
              showArrows={!isMobile}
              showThumbnails
              alt="Site photo"
            />
          )}

          {/* Other Links */}
          {site.otherLinks && site.otherLinks.length > 0 && (
            <Collapsible open={linksOpen} onOpenChange={setLinksOpen}>
              <CollapsibleTrigger
                className={`flex items-center justify-between w-full py-2 text-sm font-medium hover:underline rounded px-3 ${
                  linksOpen ? 'bg-transparent' : 'bg-muted'
                }`}
              >
                <span>Other Links ({site.otherLinks.length})</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${linksOpen ? 'rotate-180' : ''}`}
                />
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-2">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {site.otherLinks.map((link) => (
                    <a
                      key={link.link}
                      href={link.link}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted transition-colors min-w-0"
                    >
                      <ExternalLink className="h-4 w-4 shrink-0" />
                      <span className="truncate">{link.description}</span>
                    </a>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          )}

          {/* Nearby Stations */}
          {site && nearbyStationData.length > 0 && (
            <Collapsible open={stationsOpen} onOpenChange={setStationsOpen}>
              <CollapsibleTrigger
                className={`flex items-center justify-between w-full py-2 text-sm font-medium hover:underline rounded px-3 ${
                  stationsOpen ? 'bg-transparent' : 'bg-muted'
                }`}
              >
                <span>Nearby Weather Stations ({nearbyStationData.length} within 10km)</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${stationsOpen ? 'rotate-180' : ''}`}
                />
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-2 pt-2 flex flex-wrap gap-2">
                {nearbyStationData.map((station) => (
                  <StationPreview
                    key={String(station.data._id)}
                    data={station.data}
                    distance={station.distance}
                  />
                ))}
              </CollapsibleContent>
            </Collapsible>
          )}

          {/* Nearby Webcams */}
          {site && nearbyWebcamData.length > 0 && (
            <Collapsible open={webcamsOpen} onOpenChange={setWebcamsOpen}>
              <CollapsibleTrigger
                className={`flex items-center justify-between w-full py-2 text-sm font-medium hover:underline rounded px-3 ${
                  webcamsOpen ? 'bg-transparent' : 'bg-muted'
                }`}
              >
                <span>Nearby Webcams ({nearbyWebcamData.length} within 10km)</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${webcamsOpen ? 'rotate-180' : ''}`}
                />
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-2 pt-2 flex flex-wrap gap-2">
                {nearbyWebcamData.map((webcam) => (
                  <WebcamPreview
                    key={webcam.data._id}
                    _id={webcam.data._id}
                    name={webcam.data.name}
                    distance={webcam.distance}
                    currentUrl={webcam.data.currentUrl}
                    onClick={() => navigate(`/webcams/${webcam.data._id}`)}
                  />
                ))}
              </CollapsibleContent>
            </Collapsible>
          )}

          {/* Disclaimer */}
          <div>
            <p className="text-[10px] text-muted-foreground whitespace-pre-wrap">
              Zephyr does not guarantee the accuracy of this information. Pilots are responsible for
              verifying current conditions.
            </p>
          </div>
        </div>
      ) : null}
    </>
  );

  const siteDescription = site
    ? `${site.name} — flying site in New Zealand.${site.description ? ` ${site.description.slice(0, 120)}` : ''}`
    : 'Flying site in New Zealand';

  // Mobile: Full-screen layout
  if (isMobile) {
    return (
      <div className="fixed inset-0 bg-background flex flex-col z-100">
        {site && <SEO title={site.name} description={siteDescription} path={`/sites/${id}`} />}
        {/* Header */}
        <div className="sticky top-0 z-10 bg-background p-4 pb-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              variant="ghost"
              size="icon"
              autoFocus
              aria-label="Close details and return to map"
              onClick={closeDetails}
              className={getButtonStyle(flyingMode)}
            >
              <ArrowLeft className={getIconStyle(flyingMode)} />
            </Button>
            <div className="flex w-full text-center justify-evenly items-center mb-3">
              {headerContent}
              {site?.validBearings && (
                <WindCompass
                  bearing={undefined}
                  validBearings={site.validBearings}
                  containerSize={{ width: 24, height: 24 }}
                />
              )}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 pt-1 flex flex-col gap-4">{bodyContent}</div>

        {/* Copy link */}
        {site && isStandalone && (
          <Button
            variant="secondary"
            size="icon"
            aria-label="Copy link"
            className="fixed bottom-5 left-5 rounded-full shadow-md z-20"
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast.success('Site URL copied to clipboard');
            }}
          >
            <Link2 className="h-4 w-4" />
          </Button>
        )}
      </div>
    );
  }

  // Desktop: Dialog overlay
  return (
    <Dialog open onOpenChange={closeDetails}>
      {site && <SEO title={site.name} description={siteDescription} path={`/sites/${id}`} />}
      <DialogContent
        className="sm:max-w-3xl w-[95vw] max-h-[90vh] overflow-hidden flex flex-col gap-0 focus:outline-none"
        onOpenAutoFocus={focusDialogContent}
      >
        <DialogHeader className="pb-2">
          <DialogTitle className="text-center mb-3">
            <div className="flex w-full justify-center items-center">
              {site?.validBearings && (
                <div className="mr-8">
                  <WindCompass
                    bearing={undefined}
                    validBearings={site.validBearings}
                    containerSize={{ width: 24, height: 24 }}
                  />
                </div>
              )}
              {headerContent}
            </div>
          </DialogTitle>
          <DialogDescription className="sr-only">Flying site details.</DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto flex-1 p-1">{bodyContent}</div>
      </DialogContent>
    </Dialog>
  );
}
