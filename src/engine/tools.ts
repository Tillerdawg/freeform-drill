// Find a tool (2026-12-08, from the 2026-12-07 review): the editor's tools by the words a drill writer would use for them
// ("page" for a set, "gate turn" for rotating around one performer), each saying where it lives. Find opens the ones it can.
import { matchesSearch } from './roster';

export interface Tool { id: string; name: string; where: string; words: string; needsSelection?: true }

export const TOOLS: Tool[] = [
  { id: 'add-set', name: 'Add a set', where: '+ Set, beside the timeline', words: 'new set page picture count next' },
  { id: 'sets-list', name: 'Sets list', where: 'the Set tab, Sets list…', words: 'production sheet table spreadsheet counts measures tempo' },
  { id: 'review', name: 'Review the show', where: 'the Review tab', words: 'check warnings problems errors too close step size' },
  { id: 'print', name: 'Print charts and dot sheets', where: 'Export, then Print…', words: 'print pdf paper coordinate sheets drill charts cards' },
  { id: 'video', name: 'Make a video', where: 'Export, then Video…', words: 'mp4 movie animation boosters group chat' },
  { id: 'share', name: 'Share with performers', where: 'Share… in the top bar', words: 'publish phones students link qr code send update' },
  { id: 'shortcuts', name: 'Keyboard shortcuts', where: 'Help, then Keyboard shortcuts (or press ?)', words: 'keys hotkeys cheat sheet' },
  { id: 'guide', name: 'How-to guide', where: 'Help, then How-to guide', words: 'help manual instructions documentation' },
  { id: 'shapes', name: 'Shapes', where: 'Shape in the toolbar, with performers selected', words: 'line arc curve circle bezier block star spiral polygon letters form', needsSelection: true },
  { id: 'adjust-spacing', name: 'Adjust spacing', where: 'the Select tab, with the rest of a line, curve, or circle selected', words: 'close the hole gap missing performer quit slide spread respace interval', needsSelection: true },
  { id: 'swap', name: 'Swap spots', where: 'the Select tab, with two performers selected', words: 'trade switch exchange', needsSelection: true },
  { id: 'gate-turn', name: 'Rotate around a performer', where: 'More tools, then Rotate, Around', words: 'gate turn pivot pinwheel spin hinge', needsSelection: true },
  { id: 'rotate', name: 'Rotate and stretch', where: 'More tools, then Rotate (or the frame on the field)', words: 'turn scale resize expand shrink', needsSelection: true },
  { id: 'mirror', name: 'Mirror and copy sides', where: 'More tools, then Mirror', words: 'flip copy side 1 2 symmetric reflect', needsSelection: true },
  { id: 'ftl', name: 'Follow the leader', where: 'More tools, then Path', words: 'ftl path trail route', needsSelection: true },
  { id: 'counter-march', name: 'Counter-march', where: 'More tools, then Path', words: 'countermarch cm turn back', needsSelection: true },
  { id: 'step-off', name: 'Delayed step-offs', where: 'More tools, then Move', words: 'hold then move ripple wait stagger', needsSelection: true },
  { id: 'half-time', name: 'Half time', where: 'More tools, then Move', words: 'halftime slow step', needsSelection: true },
  { id: 'turning', name: 'Turning moves', where: 'More tools, then Move', words: 'turn rotate while moving long way around arc', needsSelection: true },
  { id: 'snap', name: 'Snap to grid', where: 'More tools, then Snap', words: 'align grid whole step clean up', needsSelection: true },
  { id: 'labels', name: 'Dot labels', where: 'More tools, then Labels', words: 'numbers names letters overlap collide', needsSelection: true },
  { id: 'markup', name: 'Markup', where: 'More tools, then Markup', words: 'notes text arrows draw ink annotate' },
  { id: 'props', name: 'Props', where: 'the Show tab, Props', words: 'platform riser prop scenery set piece' },
  { id: 'groups', name: 'Groups', where: 'the Select tab, Save as group…', words: 'brass winds battery guard section selection save' },
  { id: 'music', name: 'Music', where: 'Music, beside the timeline', words: 'recording score musescore audio downbeats sync tempo rehearsal track metronome' },
  { id: 'trace', name: 'Picture to trace', where: 'the Show tab, Picture to trace', words: 'logo image sketch background underlay' },
  { id: 'import', name: 'Import a show', where: 'the show menu, Import…', words: 'open file pyware 3dj 3dz openmarch ultimate dot book' },
  { id: 'backup', name: 'Save and back up', where: 'the show menu, Save or Full backup…', words: 'export download file save backup copy computer' },
];

/** Tools whose name or drill words match every word typed (by its start), best first: the name before the words. */
export function findTools(query: string): Tool[] {
  if (!query.trim()) return [];
  return TOOLS.filter((t) => matchesSearch(query, t.name, t.words))
    .map((t, k) => ({ t, k, byName: matchesSearch(query, t.name) }))
    .sort((a, b) => Number(b.byName) - Number(a.byName) || a.k - b.k).map((x) => x.t);
}
