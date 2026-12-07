import { useState } from 'react';
import { Button } from '@/platform/systems/studio/components/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/platform/systems/studio/components/dropdown-menu';

export const Actions = () => (
  <DropdownMenu>
    <DropdownMenuTrigger render={<Button variant='outline' />}>新建</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem>新建文档</DropdownMenuItem>
      <DropdownMenuItem>新建文件夹</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem>
        Import<DropdownMenuShortcut>⌘I</DropdownMenuShortcut>
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

export const Checkboxes = () => {
  const [hidden, setHidden] = useState(false);
  const [sorted, setSorted] = useState(true);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant='outline' />}>视图</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuCheckboxItem checked={sorted} onCheckedChange={setSorted}>
          Sort by name
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={hidden} onCheckedChange={setHidden}>
          Show hidden files
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const Radio = () => {
  const [density, setDensity] = useState('default');
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant='outline' />}>Density: {density}</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Density</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
            <DropdownMenuRadioItem value='compact'>Compact</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value='default'>默认</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value='comfortable'>Comfortable</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
