// One resource: the title (a link to it) with its host beneath, the description and any note, then its status,
// count and compatibility. Drawn in the category's ink by the section around it.

import { Small, Status, TextLink } from "@dblodorn/sound-ui";
import { host, type Resource } from "@/lib/resources";

const P = "m-0 max-w-[64ch]";

export default function ResourceRow({ r }: { r: Resource }) {
  return (
    <li className="grid gap-x-8 gap-y-1.5 border-t border-dashed border-foreground py-3 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_8rem]">
      <div className="grid content-start gap-0.5">
        <TextLink href={r.url} external className="[overflow-wrap:anywhere]">{r.title}</TextLink>
        <Small className="opacity-60 [overflow-wrap:anywhere]">{host(r.url)}</Small>
      </div>
      <div className="grid content-start gap-1">
        <p className={P}>{r.desc}</p>
        {r.note && <p className={`${P} text-label opacity-60`}>{r.note}</p>}
      </div>
      <div className="flex flex-wrap content-start gap-x-4 gap-y-0.5 tabular-nums md:grid">
        <Status kind={r.status} />
        {r.count && <Small>{r.count}</Small>}
        {r.compat && <Small>{r.compat}</Small>}
      </div>
    </li>
  );
}
