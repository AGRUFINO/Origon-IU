import { IconDisplay } from '@/components/icon-display';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export default function Home() {
  return (
    <div className="flex flex-col h-screen">
      <IconDisplay />
      <div className="p-4 border-t">
        <Label htmlFor="example-textarea">Example Textarea</Label>
        <Textarea id="example-textarea" placeholder="Type your message here." className="mt-2" />
      </div>
    </div>
  );
}
