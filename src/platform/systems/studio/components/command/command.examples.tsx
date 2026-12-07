import { useState } from 'react';
import { Button } from '@/platform/systems/studio/components/button';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/platform/systems/studio/components/command';

export const Dialog = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant='outline' onClick={() => setOpen(true)}>
        Open command menu
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command>
          <CommandInput placeholder='Type a command' />
          <CommandList>
            <CommandEmpty>No results.</CommandEmpty>
            <CommandGroup heading='Pages'>
              <CommandItem onSelect={() => setOpen(false)}>原型</CommandItem>
              <CommandItem onSelect={() => setOpen(false)}>设计系统</CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading='Settings'>
              <CommandItem onSelect={() => setOpen(false)}>Toggle dark mode</CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
};
