// The ⌘K palette's dialog. It loads shortly after the app starts (CommandPalette.tsx), so cmdk
// isn't in the main bundle.
import { Fragment, useContext, type RefObject } from 'react';
import { getRouteApi, useMatches, useMatchRoute, useNavigate, type NavigateOptions } from '@tanstack/react-router';
import {
  Command,
  CommandDialog,
  CommandDrawer,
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
  { preference: 'system', label: '匹配设备外观', keywords: 'system automatic' },
  { preference: 'light', label: '浅色模式', keywords: 'bright' },
  { preference: 'dark', label: '深色模式', keywords: 'night' },
];

const rootApi = getRouteApi('__root__');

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

  const finalFocus = () => {
    const target = returnFocus.current;
    // Restore this opening's origin after the modal releases focus containment.
    // Never fall back to the dialog library's older focus history.
    queueMicrotask(() => {
      const active = document.activeElement;
      // A pointer dismissal that already focused another control keeps that focus.
      if (
        target?.isConnected &&
        (active === document.body || active?.closest('[data-slot="dialog-content"], [data-slot="command-drawer"]'))
      ) {
        target.focus({ preventScroll: true });
      }
    });
    return false;
  };
  const palette = (
    <Command className={phone ? 'min-h-0 flex-1 rounded-none!' : undefined}>
      <CommandInput placeholder='搜索工作室内容' />
      <CommandList>
        <CommandEmpty>未找到结果。</CommandEmpty>

        <CommandGroup heading='位置'>
          <CommandItem value='home overview' disabled={onHome} onSelect={() => go({ to: '/' })}>
            首页
          </CommandItem>
          {import.meta.env.DEV && (
            <CommandItem
              value='studio settings configuration modules contributors admins'
              onSelect={() => go({ to: '/settings' } as never)}
            >
              工作室设置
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

        <CommandGroup heading='外观'>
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
                <span className='ml-auto shrink-0 text-xs text-muted-foreground'>当前</span>
              )}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );

  // On a phone the palette is a bottom sheet that knows about the on-screen keyboard (CommandDrawer).
  return phone ? (
    <CommandDrawer open={open} onOpenChange={setOpen} finalFocus={finalFocus}>
      {palette}
    </CommandDrawer>
  ) : (
    <CommandDialog open={open} onOpenChange={setOpen} finalFocus={finalFocus}>
      {palette}
    </CommandDialog>
  );
}
