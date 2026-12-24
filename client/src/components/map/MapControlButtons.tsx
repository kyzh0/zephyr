import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import {
  Menu,
  HelpCircle,
  Grid3X3,
  Layers,
  HandHelping,
  Camera,
  LocateFixed,
  History,
  Mail,
  Hourglass,
  Undo2,
  Bell,
  Heart,
  HeartPlus,
  X,
  Check,
  Trash2,
  ZoomIn,
  ZoomOut,
  Wind,
  ThermometerIcon
} from 'lucide-react';
import { toast } from 'sonner';

import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { HistorySlider } from './HistorySlider';
import { FilterDialog } from './FilterDialog';
import { SearchBar } from './SearchBar';
import { MapIconButton } from './MapIconButton';
import {
  MAP_OVERLAYS,
  MAP_VIEW_MODES,
  WIND_UNITS,
  SPORT_LABELS,
  type MapControlHandlers,
  type MapViewMode,
  type SportType,
  getStoredValue
} from '@/components/map';

import { getButtonStyle, getIconStyle } from '@/lib/utils';
import { useIsMobile } from '@/hooks';
import { useAppStore, useMapStore } from '@/store';

const VALID_VIEW_MODES = new Set<string>(Object.values(MAP_VIEW_MODES));
function isMapViewMode(value: string): value is MapViewMode {
  return VALID_VIEW_MODES.has(value);
}

const MAX_FAVOURITES = 5;
const MAX_FAVOURITE_LENGTH = 15;

export function MapControlButtons({
  onLayerToggle,
  onLocateClick,
  onHistoryChange,
  onSiteDirectionFilterChange,
  onSearchSelect,
  onFavouriteSelect,
  onZoomIn,
  onZoomOut
}: MapControlHandlers) {
  const overlay = useMapStore((s) => s.overlay);
  const unit = useMapStore((s) => s.unit);
  const viewMode = useMapStore((s) => s.viewMode);
  const historyOffset = useMapStore((s) => s.historyOffset);
  const stationElevationFilter = useMapStore((s) => s.stationElevationFilter);
  const selectedSiteDirection = useMapStore((s) => s.selectedSiteDirection);
  const minimizeRecents = useMapStore((s) => s.minimizeRecents);
  const minimizeFavourites = useMapStore((s) => s.minimizeFavourites);
  const toggleWebcams = useMapStore((s) => s.toggleWebcams);
  const toggleSoundings = useMapStore((s) => s.toggleSoundings);
  const setUnit = useMapStore((s) => s.setUnit);
  const setViewMode = useMapStore((s) => s.setViewMode);
  const toggleMinimizeRecents = useMapStore((s) => s.toggleMinimizeRecents);
  const toggleMinimizeFavourites = useMapStore((s) => s.toggleMinimizeFavourites);
  const setStationElevationFilter = useMapStore((s) => s.setStationElevationFilter);

  const flyingMode = useAppStore((s) => s.flyingMode);
  const toggleFlyingMode = useAppStore((s) => s.toggleFlyingMode);
  const sport = useAppStore((s) => s.sport);
  const setSport = useAppStore((s) => s.setSport);
  const welcomeDismissed = useAppStore((s) => s.welcomeDismissed);
  const recentStations = useAppStore((s) => s.recentStations);
  const favourites = useAppStore((s) => s.favourites);
  const addFavourite = useAppStore((s) => s.addFavourite);
  const removeFavourite = useAppStore((s) => s.removeFavourite);

  const showWebcams = overlay === MAP_OVERLAYS.WEBCAMS;
  const showSoundings = overlay === MAP_OVERLAYS.SOUNDINGS;
  const isHistoricData = historyOffset < 0;
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const isFlyingMode = flyingMode && isMobile;
  const btnClass = getButtonStyle(isFlyingMode);
  const iconClass = getIconStyle(isFlyingMode);

  const [isLocating, setIsLocating] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const [enteringNewFavourite, setEnteringNewFavourite] = useState(false);
  const [newFavouriteName, setNewFavouriteName] = useState('');

  useEffect(() => {
    if (!isLocating) return;

    const run = async () => {
      try {
        await onLocateClick();
      } catch {
        toast.error('Geolocation error');
      } finally {
        setIsLocating(false);
      }
    };

    run();
  }, [isLocating, onLocateClick]);

  useEffect(() => {
    if (!welcomeDismissed) {
      navigate('/help');
    }
  }, [navigate, welcomeDismissed]);

  const saveNewFavourite = () => {
    const guid = crypto.randomUUID();
    const lng = getStoredValue('lon', 0);
    const lat = getStoredValue('lat', 0);
    const zoom = getStoredValue('zoom', 0);

    addFavourite(guid, newFavouriteName, lat, lng, zoom);
    setEnteringNewFavourite(false);
  };

  const toggleEnteringNewFavourite = () => {
    setNewFavouriteName('');
    setEnteringNewFavourite(!enteringNewFavourite);
  };

  const renderMenuContent = () => (
    <div className="flex flex-col gap-0">
      <div className="px-2 py-1.5">
        <Tabs
          value={viewMode}
          onValueChange={(value) => {
            if (isMapViewMode(value)) setViewMode(value);
            setMenuOpen(false);
          }}
          className="h-9"
        >
          <TabsList className="h-9 w-full">
            <TabsTrigger
              disabled={isHistoricData}
              value={MAP_VIEW_MODES.STATIONS}
              className="h-8 flex-1"
            >
              Stations
            </TabsTrigger>
            <TabsTrigger
              disabled={isHistoricData}
              value={MAP_VIEW_MODES.SITES}
              className="h-8 flex-1"
            >
              Sites
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="border-t my-1" />
      <Button
        variant="ghost"
        size="sm"
        className="justify-start gap-2"
        onClick={() => {
          onHistoryChange(-30);
          setMenuOpen(false);
        }}
        disabled={isHistoricData || viewMode === MAP_VIEW_MODES.SITES}
      >
        <Hourglass className={`${iconClass} opacity-70`} />
        History View
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="justify-start gap-2"
        onClick={() => {
          navigate('/grid');
          setMenuOpen(false);
        }}
        disabled={isHistoricData}
      >
        <Grid3X3 className={`${iconClass} opacity-70`} />
        Grid View
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="justify-start gap-2"
        onClick={() => {
          toggleSoundings();
          setMenuOpen(false);
        }}
        disabled={isHistoricData}
      >
        <svg
          viewBox="0 0 18 18"
          className={`${iconClass} opacity-70 ${showSoundings ? 'fill-blue-500' : ''}`}
        >
          <g transform="rotate(-90, 9, 9)">
            <path d="m18,2.47l-9,6.53l-4.38,-4.38l-4.62,3.38l0,-2.48l4.83,-3.52l4.38,4.38l8.79,-6.38m0,12l-4.7,0l-4.17,3.34l-6.13,-5.93l-3,2.13l0,2.46l2.8,-2l6.2,6l5,-4l4,0l0,-2z" />
          </g>
        </svg>
        <span className={showSoundings ? 'text-blue-500' : ''}>Soundings</span>
      </Button>
      <div className="border-t my-1" />
      <Button
        variant="ghost"
        size="sm"
        className="justify-start gap-2"
        onClick={() => {
          setMenuOpen(false);
          navigate('/help');
        }}
      >
        <HelpCircle className={`${iconClass} opacity-70`} />
        Help
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="justify-start gap-2"
        onClick={() => {
          setMenuOpen(false);
          navigate('/donate');
        }}
      >
        <HandHelping className={`${iconClass} opacity-70`} />
        Donate
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="justify-start gap-2"
        onClick={() => {
          setMenuOpen(false);
          navigate('/contact');
        }}
      >
        <Mail className={`${iconClass} opacity-70`} />
        Contact
      </Button>
      <div className="border-t my-1" />
      <div className="px-2 py-1.5">
        <Tabs
          value={isFlyingMode ? 'on' : 'off'}
          onValueChange={(value) => {
            if ((value === 'on') !== isFlyingMode) {
              setViewMode(MAP_VIEW_MODES.STATIONS);
              toggleFlyingMode();
            }
            setMenuOpen(false);
          }}
          className="h-9"
        >
          <TabsList className="h-9 w-full">
            <TabsTrigger value="off" className="h-8 flex-1">
              Off
            </TabsTrigger>
            <TabsTrigger value="on" className="h-8 flex-1">
              Flying Mode
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="border-t my-1" />
      <div className="px-2 py-1.5">
        <Select
          value={sport}
          onValueChange={(v) => {
            setSport(v as SportType);
            setMenuOpen(false);
          }}
        >
          <SelectTrigger className="h-9 w-full text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.entries(SPORT_LABELS) as [SportType, string][]).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  return (
    <>
      {/* Top left controls */}
      <div
        className={`flex flex-wrap gap-2 items-start absolute top-2.5 left-2.5 z-50 right-2.5 md:right-auto`}
      >
        {isMobile ? (
          <>
            {/* Mobile: Hamburger menu + Search + Webcams */}
            {!isFlyingMode && (
              <Popover open={menuOpen} onOpenChange={setMenuOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className={btnClass}
                    aria-label={menuOpen ? 'Close map menu' : 'Open map menu'}
                    aria-expanded={menuOpen}
                  >
                    <Menu className={`${iconClass} opacity-70`} />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" sideOffset={4} className="p-1 w-auto">
                  {renderMenuContent()}
                </PopoverContent>
              </Popover>
            )}
            {isFlyingMode && (
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleFlyingMode}
                className={`${btnClass} bg-background`}
                aria-label="Exit flying mode"
              >
                <Undo2 className={`${iconClass} opacity-70`} />
              </Button>
            )}
            {!isFlyingMode && <SearchBar disabled={isHistoricData} onSelect={onSearchSelect} />}
            {!isFlyingMode && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/notifications');
                }}
                disabled={isHistoricData}
                className={`${btnClass} bg-background`}
                aria-label="Wind alerts"
              >
                <Bell className={`${iconClass} opacity-70`} />
              </Button>
            )}
            <MapIconButton
              variant="ghost"
              size="sm"
              onClick={toggleWebcams}
              disabled={isHistoricData}
              className={`${btnClass} bg-background ${showWebcams ? '*:[svg]:stroke-blue-500' : ''}`}
              label={showWebcams ? 'Hide webcams on map' : 'Show webcams on map'}
              pressed={showWebcams}
            >
              <Camera className={`${iconClass} opacity-70`} />
            </MapIconButton>
            {isFlyingMode && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/grid')}
                className={`${btnClass} bg-background`}
                aria-label="Grid view of nearby stations"
              >
                <Grid3X3 className={`${iconClass} opacity-70`} />
              </Button>
            )}
          </>
        ) : (
          <>
            {/* Large screens: Top-left group */}
            <SearchBar disabled={isHistoricData} onSelect={onSearchSelect} />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={btnClass}
                  aria-label="Help"
                  onClick={() => navigate('/help')}
                >
                  <HelpCircle className={`${iconClass} opacity-70`} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Help</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={btnClass}
                  aria-label="Donate"
                  onClick={() => navigate('/donate')}
                >
                  <HandHelping className={`${iconClass} opacity-70`} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Donate</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={btnClass}
                  aria-label="Contact"
                  onClick={() => navigate('/contact')}
                >
                  <Mail className={`${iconClass} opacity-70`} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Contact</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onHistoryChange(isHistoricData ? 0 : -30)}
                  disabled={viewMode === MAP_VIEW_MODES.SITES}
                  aria-label={historyOffset < 0 ? 'Hide history' : 'Show history'}
                  aria-pressed={isHistoricData}
                  className={`${btnClass} bg-background ${
                    historyOffset < 0 ? '*:[svg]:stroke-blue-500' : ''
                  }`}
                >
                  <Hourglass className={`${iconClass} opacity-70`} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{historyOffset < 0 ? 'Hide' : 'Show'} History</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/grid')}
                  disabled={isHistoricData}
                  className={btnClass}
                  aria-label="Grid view of nearby stations"
                >
                  <Grid3X3 className={`${iconClass} opacity-70`} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Grid view of nearby stations</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleWebcams}
                  disabled={isHistoricData}
                  aria-label={showWebcams ? 'Hide webcams on map' : 'Show webcams on map'}
                  aria-pressed={showWebcams}
                  className={`${btnClass} bg-background ${
                    showWebcams ? '*:[svg]:stroke-blue-500' : ''
                  }`}
                >
                  <Camera className={`${iconClass} opacity-70`} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{showWebcams ? 'Hide' : 'Show'} webcams on map</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleSoundings}
                  disabled={isHistoricData}
                  className={`${btnClass} bg-background ${showSoundings ? 'fill-blue-500' : ''}`}
                  aria-label={showSoundings ? 'Hide soundings on map' : 'Show soundings on map'}
                  aria-pressed={showSoundings}
                >
                  <svg viewBox="0 0 18 18" className={`${iconClass} opacity-70`}>
                    <g transform="rotate(-90, 9, 9)">
                      <path d="m18,2.47l-9,6.53l-4.38,-4.38l-4.62,3.38l0,-2.48l4.83,-3.52l4.38,4.38l8.79,-6.38m0,12l-4.7,0l-4.17,3.34l-6.13,-5.93l-3,2.13l0,2.46l2.8,-2l6.2,6l5,-4l4,0l0,-2z" />
                    </g>
                  </svg>
                </Button>
              </TooltipTrigger>
              <TooltipContent>{showSoundings ? 'Hide' : 'Show'} soundings on map</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Tabs
                  value={viewMode}
                  onValueChange={(value) => {
                    if (isMapViewMode(value)) setViewMode(value);
                  }}
                  className="h-9"
                >
                  <TabsList className="h-9">
                    <TabsTrigger
                      disabled={isHistoricData}
                      value={MAP_VIEW_MODES.STATIONS}
                      className="h-8"
                    >
                      Stations
                    </TabsTrigger>
                    <TabsTrigger
                      disabled={isHistoricData}
                      value={MAP_VIEW_MODES.SITES}
                      className="h-8"
                    >
                      Sites
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </TooltipTrigger>
              <TooltipContent>
                Switch between viewing weather stations or flying sites
              </TooltipContent>
            </Tooltip>
            {viewMode === MAP_VIEW_MODES.STATIONS && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Select value={sport} onValueChange={(v) => setSport(v as SportType)}>
                      <SelectTrigger className="h-9 text-sm bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(Object.entries(SPORT_LABELS) as [SportType, string][]).map(
                          ([value, label]) => (
                            <SelectItem key={value} value={value}>
                              {value === 'temperature' ? (
                                <ThermometerIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                              ) : (
                                <Wind className="w-5 h-5 sm:w-6 sm:h-6" />
                              )}
                              {label}
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                  </span>
                </TooltipTrigger>
                <TooltipContent side="right">Display mode for map markers</TooltipContent>
              </Tooltip>
            )}
          </>
        )}
      </div>

      {/* Top right controls */}
      <div className={`flex flex-col gap-2 items-end absolute top-2.5 right-2.5 z-50`}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsLocating(true)}
              className={btnClass}
              aria-label="Find my location"
            >
              <LocateFixed
                className={`${iconClass} opacity-70 ${isLocating ? 'animate-ping' : ''}`}
              />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">Find my location</TooltipContent>
        </Tooltip>
        {!isFlyingMode && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const newUnit = unit === WIND_UNITS.KMH ? WIND_UNITS.KT : WIND_UNITS.KMH;
                  setUnit(newUnit);
                  toast.info(`Switched to ${newUnit === WIND_UNITS.KMH ? 'km/h' : 'knots'}`);
                }}
                className={`${btnClass} text-xs font-semibold bg-background`}
                aria-label={`Change unit to ${unit === WIND_UNITS.KT ? 'km/h' : 'knots'}`}
              >
                {unit === WIND_UNITS.KT ? 'kt' : 'km/h'}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left">
              Change unit to {unit === WIND_UNITS.KT ? 'km/h' : 'kt'}
            </TooltipContent>
          </Tooltip>
        )}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={onLayerToggle}
              className={`${btnClass} bg-background`}
              aria-label="Switch map layer"
            >
              <Layers className={`${iconClass} opacity-70`} />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">Switch map layer</TooltipContent>
        </Tooltip>
        {!isFlyingMode && (
          <FilterDialog
            stationElevationFilter={stationElevationFilter}
            onStationElevationFilterChange={setStationElevationFilter}
            siteDirectionFilter={selectedSiteDirection}
            onSiteDirectionFilterChange={onSiteDirectionFilterChange}
            viewMode={viewMode}
          />
        )}
      </div>

      {/* History Slider at bottom */}
      {historyOffset < 0 && (
        <HistorySlider
          historyOffset={historyOffset}
          onHistoryChange={onHistoryChange}
          disabled={viewMode === MAP_VIEW_MODES.SITES}
        />
      )}

      {/* Bottom left - Zoom controls (flying mode only) */}
      {isFlyingMode && (
        <div className="absolute bottom-2.5 left-2.5 z-50 flex flex-col gap-1.5">
          <MapIconButton
            variant="ghost"
            size="sm"
            onClick={onZoomIn}
            label="Zoom in"
            className={`${btnClass} bg-background`}
          >
            <ZoomIn className={`${iconClass} opacity-70`} />
          </MapIconButton>
          <MapIconButton
            variant="ghost"
            size="sm"
            onClick={onZoomOut}
            label="Zoom out"
            className={`${btnClass} bg-background`}
          >
            <ZoomOut className={`${iconClass} opacity-70`} />
          </MapIconButton>
        </div>
      )}

      {/* Bottom left - Recent Stations & Favourites (hidden in flying & history mode) */}
      {!isFlyingMode && !isHistoricData && (
        <div className="absolute bottom-2.5 left-2.5 z-50 flex flex-col gap-1.5 items-start">
          {recentStations.length > 0 && (
            <>
              {minimizeRecents ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={toggleMinimizeRecents}
                      className={btnClass}
                      aria-label="Show recent stations"
                    >
                      <History className={`${iconClass} opacity-70`} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Show recent stations</TooltipContent>
                </Tooltip>
              ) : (
                <div className="bg-background/95 backdrop-blur-sm border rounded-lg shadow-lg p-2 max-w-50">
                  <div
                    className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1.5 px-1 cursor-pointer hover:text-foreground transition-colors"
                    onClick={toggleMinimizeRecents}
                  >
                    <History className={`${iconClass} h-3 w-3`} />
                    <span>Recent Stations</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {recentStations.map((station) => {
                      const displayName =
                        station.name.length > 14
                          ? `${station.name.slice(0, 7)}...${station.name.slice(-5)}`
                          : station.name;
                      return (
                        <Button
                          key={station.id}
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            navigate(`/stations/${station.id}`, { state: { fromMap: true } })
                          }
                          className="h-7 justify-start text-xs font-normal px-2 truncate"
                        >
                          {displayName}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {minimizeFavourites ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleMinimizeFavourites}
                  className={btnClass}
                  aria-label="Show favourites"
                >
                  <Heart className={`${iconClass} opacity-70`} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Show favourites</TooltipContent>
            </Tooltip>
          ) : (
            <div
              className={`bg-background/95 backdrop-blur-sm border rounded-lg shadow-lg p-1 ${isMobile ? 'w-40' : 'w-60'}`}
            >
              <div className="flex justify-between mb-1.5 pr-2 text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors">
                <Button
                  disabled={favourites.length >= MAX_FAVOURITES || enteringNewFavourite}
                  variant="ghost"
                  size="sm"
                  aria-label="Add favourite"
                  className={`h-7 cursor-pointer ${favourites.length >= MAX_FAVOURITES || enteringNewFavourite ? '' : 'text-destructive hover:text-destructive'}`}
                  onClick={toggleEnteringNewFavourite}
                >
                  <HeartPlus className="h-3.5 w-3.5" />
                </Button>
                <div
                  className="flex flex-1 items-center justify-between"
                  onClick={() => {
                    toggleMinimizeFavourites();
                    setEnteringNewFavourite(false);
                  }}
                >
                  <span className="text-[10px]">
                    {favourites.length}/{MAX_FAVOURITES}
                  </span>
                  <span>Favourites</span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div>
                  {favourites.length < MAX_FAVOURITES && enteringNewFavourite && (
                    <div className="flex gap-1 items-center">
                      <Button
                        variant="ghost"
                        size="xs"
                        className="h-7 cursor-pointer text-destructive hover:text-destructive"
                        aria-label="Cancel adding favourite"
                        onClick={toggleEnteringNewFavourite}
                      >
                        <X />
                      </Button>
                      <Input
                        placeholder="Name..."
                        value={newFavouriteName}
                        onChange={(e) => setNewFavouriteName(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === 'Enter' && newFavouriteName.length && saveNewFavourite()
                        }
                        maxLength={MAX_FAVOURITE_LENGTH}
                        className="h-7"
                      />
                      <Button
                        variant="ghost"
                        size="xs"
                        className="h-7 cursor-pointer text-green-500 hover:text-green-500"
                        aria-label="Save favourite"
                        onClick={saveNewFavourite}
                      >
                        <Check />
                      </Button>
                    </div>
                  )}
                </div>

                {favourites.map((favourite) => {
                  return (
                    <div
                      key={favourite.id}
                      className="flex items-center
                    "
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          onFavouriteSelect(favourite);
                        }}
                        className="flex-1 justify-start text-xs font-normal px-2 truncate cursor-pointer"
                      >
                        {favourite.name}
                      </Button>
                      <Button
                        variant="ghost"
                        size="xs"
                        className="h-7 cursor-pointer text-destructive hover:text-destructive opacity-50"
                        aria-label={`Remove favourite ${favourite.name}`}
                        onClick={() => removeFavourite(favourite.id)}
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default MapControlButtons;
