// The ⌘K palette's dialog. It loads shortly after the app starts (CommandPalette.tsx), so cmdk
// isn't in the main bundle.
import { Fragment, useContext, useEffect, useState, type CSSProperties, type RefObject } from 'react';
import { getRouteApi, useMatches, useMatchRoute, useNavigate, type NavigateOptions } from '@tanstack/react-router';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/platform/systems/studio/components/command';
import { moduleApps, type PaletteContext } from '@/platform/app/modules';
import type { Artifact, Prototype } from '@/platform/app/data/types';
import { ColorModeContext, usePhone, type ColorPreference } from '@/platform/app/shell/appPrefs';

// Appearance: Studio follows the device unless you pick light or dark here.
const APPEARANCE: { preference: ColorPreference; label: string; keywords: string }[] = [
  { preference: 'system', label: 'Match device appearance', keywords: 'system automatic' },
  { preference: 'light', label: 'Light mode', keywords: 'bright' },
  { preference: 'dark', label: 'Dark mode', keywords: 'night' },
];

const rootApi = getRouteApi('__root__');

// The part of the screen you can see. On a phone the on-screen keyboard covers the bottom of the page, which a fixed
// dialog doesn't know about, so a palette a third of the way down left most of its list under the keyboard, where it
// couldn't be scrolled into view. On a phone the palette sits at the top of what's visible and its list ends above the
// keyboard, following it as it opens and closes (visualViewport).
function useVisibleArea(active: boolean): CSSProperties | undefined {
  const [area, setArea] = useState<{ top: number; height: number }>();
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!active || !viewport) return;
    const update = () => setArea({ top: viewport.offsetTop, height: viewport.height });
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
  }, [active]);
  return area && ({ '--visible-top': `${area.top}px`, '--visible-height': `${area.height}px` } as CSSProperties);
}

export default function CommandPaletteDialog({
  open,
  setOpen,
  returnFocus,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  returnFocus: RefObject<HTMLElement | null>;
}) {
  const manifest = rootApi.useLoaderData();
  const matchRoute = useMatchRoute();
  const { preference, setPreference } = useContext(ColorModeContext);
  const navigate = useNavigate();
  const phone = usePhone();
  const visible = useVisibleArea(open && phone);

  const go = (to: NavigateOptions) => {
    returnFocus.current = null;
    setOpen(false);
    navigate(to);
  };

  // What's open is what the routes loaded (router.tsx), so the palette never resolves an address itself.
  const loaded = useMatches().map(
    match => match.loaderData as { proto?: Prototype; artifactId?: string; artifactPath?: string } | undefined,
  );
  const openProto = loaded.find(data => data?.proto)?.proto;
  const current =
    openProto &&
    (manifest.prototypes.find(p => p.contributorKey === openProto.contributorKey && p.id === openProto.id) as
      | Prototype
      | undefined);
  const openItem = loaded.find(data => data?.artifactPath);
  const isOpen = (item: Artifact) =>
    openItem?.artifactId ? item.studioId === openItem.artifactId : item.path === openItem?.artifactPath;
  const onHome = Boolean(matchRoute({ to: '/' }));
  const context: PaletteContext = { manifest, current, isOpen, go };

  return (
    <>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        style={visible}
        className='max-sm:top-[calc(var(--visible-top,0px)+0.5rem)]'
        finalFocus={() => {
          const target = returnFocus.current;
          // Restore this opening's origin after the modal releases focus containment.
          // Never fall back to the dialog library's older focus history.
          queueMicrotask(() => {
            const active = document.activeElement;
            // A pointer dismissal that already focused another control keeps that focus.
            if (target?.isConnected && (active === document.body || active?.closest('[data-slot="dialog-content"]'))) {
              target.focus({ preventScroll: true });
            }
          });
          return false;
        }}
      >
        <Command>
          <CommandInput placeholder='Search the studio' />
          <CommandList className='max-sm:max-h-[calc(var(--visible-height,100dvh)-4.5rem)]'>
            <CommandEmpty>No results found.</CommandEmpty>

            <CommandGroup heading='Places'>
              <CommandItem value='home overview' disabled={onHome} onSelect={() => go({ to: '/' })}>
                Home
              </CommandItem>
              {import.meta.env.DEV && (
                <CommandItem
                  value='studio settings configuration modules contributors admins'
                  onSelect={() => go({ to: '/settings' } as never)}
                >
                  Studio settings
                </CommandItem>
              )}
              {moduleApps.map(({ spec, app }) => app.places && <app.places key={spec.id} {...context} />)}
            </CommandGroup>

            {[...moduleApps]
              .sort((a, b) => (a.app.paletteOrder ?? a.app.order) - (b.app.paletteOrder ?? b.app.order))
              .map(
                ({ spec, app }) =>
                  app.palette && (
                    <Fragment key={spec.id}>
                      <app.palette {...context} />
                    </Fragment>
                  ),
              )}

            <CommandGroup heading='Appearance'>
              {APPEARANCE.map(option => (
                <CommandItem
                  key={option.preference}
                  value={'appearance theme color mode ' + option.label + ' ' + option.keywords}
                  disabled={preference === option.preference}
                  onSelect={() => {
                    setOpen(false);
                    setPreference(option.preference);
                  }}
                >
                  {option.label}
                  {preference === option.preference && (
                    <span className='ml-auto shrink-0 text-xs text-muted-foreground'>Current</span>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
