import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import {
  PlaneLanding,
  AlertCircleIcon,
  ArrowLeft,
  ChevronRightIcon,
  ExternalLink,
  TriangleAlertIcon,
  Link2
} from 'lucide-react';

import SEO from '@/components/SEO';
import { ImageCarousel } from '@/components/ui/image-carousel';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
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
import { useIsMobile, useLanding } from '@/hooks';
import { useAppStore } from '@/store';

const isStandalone =
  typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches;

export default function Landing() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const closeDetails = useDetailClose();
  const isMobile = useIsMobile();
  const flyingMode = useAppStore((s) => s.flyingMode);

  const { landing, isLoading, error } = useLanding(id);

  // Navigate back if landing not found
  useEffect(() => {
    if (error instanceof ApiError && error.status === 404) navigate('/', { replace: true });
  }, [error, navigate]);

  // Shared header content
  const headerContent = isLoading ? (
    <Skeleton className="h-7 w-48 mx-auto" />
  ) : (
    <div className="grid grid-cols-1">
      <span className="text-lg sm:text-xl font-semibold leading-tight">{landing?.name}</span>

      {landing && (
        <div className="flex items-center gap-1 font-thin text-[10px] sm:text-xs">
          <a
            className="text-blue-600"
            href={`https://www.google.com/maps/place/${landing?.location.coordinates[1]},${landing?.location.coordinates[0]}`}
            target="_blank"
          >
            Open in Google Maps
          </a>
          <span>{landing.elevation}m</span>
        </div>
      )}
    </div>
  );

  // Shared body content
  const bodyContent = (
    <>
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : landing ? (
        <div className="space-y-2">
          {/* Notices */}
          {landing.mandatoryNotices && (
            <Alert variant="destructive" className="py-2">
              <AlertCircleIcon />
              <AlertDescription className="text-sm text-muted-foreground whitespace-pre-wrap">
                {landing.mandatoryNotices}
              </AlertDescription>
            </Alert>
          )}

          {/* Site Guide */}
          {landing.siteGuideUrl && (
            <Item variant="outline" size="sm" asChild className="py-2">
              <a href={landing.siteGuideUrl} target="_blank" rel="noreferrer">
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
          {landing.hazards && (
            <Alert className="py-2 text-orange-600">
              <TriangleAlertIcon />
              <AlertDescription className="text-sm text-orange-600 whitespace-pre-wrap">
                {landing.hazards}
              </AlertDescription>
            </Alert>
          )}

          {/* Description */}
          {landing.description && (
            <div
              className={
                landing.mandatoryNotices || landing.siteGuideUrl || landing.hazards
                  ? 'my-4'
                  : 'mb-4'
              }
            >
              <p className="text-sm whitespace-pre-wrap">{landing.description}</p>
            </div>
          )}

          {/* Photos */}
          {landing.images && landing.images.length > 0 && (
            <ImageCarousel
              images={landing.images.map((img) => ({
                url: `${import.meta.env.VITE_FILE_SERVER_PREFIX}/${img.url}`,
                label: img.caption || undefined
              }))}
              fit="contain"
              showArrows={!isMobile}
              showThumbnails
              alt="Landing photo"
            />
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

  const landingDescription = landing
    ? `${landing.name} — landing zone in New Zealand.${landing.description ? ` ${landing.description.slice(0, 120)}` : ''}`
    : undefined;

  // Mobile: Full-screen layout
  if (isMobile) {
    return (
      <div className="fixed inset-0 bg-background flex flex-col z-100">
        {landing && (
          <SEO title={landing.name} description={landingDescription} path={`/landings/${id}`} />
        )}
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
              <PlaneLanding />
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 pt-1 flex flex-col gap-4">{bodyContent}</div>

        {/* Copy link */}
        {landing && isStandalone && (
          <Button
            variant="secondary"
            size="icon"
            aria-label="Copy link"
            className="fixed bottom-5 left-5 rounded-full shadow-md z-20"
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast.success('Landing URL copied to clipboard');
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
      {landing && (
        <SEO title={landing.name} description={landingDescription} path={`/landings/${id}`} />
      )}
      <DialogContent
        className="sm:max-w-3xl w-[95vw] max-h-[90vh] overflow-hidden flex flex-col gap-0 focus:outline-none"
        onOpenAutoFocus={focusDialogContent}
      >
        <DialogHeader className="pb-2">
          <DialogTitle className="flex w-full text-center justify-center items-center mb-3">
            <PlaneLanding className="mr-8" />
            {headerContent}
          </DialogTitle>
          <DialogDescription className="sr-only">Landing zone details.</DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto flex-1 p-1">{bodyContent}</div>
      </DialogContent>
    </Dialog>
  );
}
