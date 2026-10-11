import capComuni from '@/data/cap-comuni.json';

type Position = [number, number];
type Comune = [label: string, lat?: number, lng?: number];

export type Provenance = { label: string; position: Position | null };

const comuniByCap = capComuni as unknown as Record<
  string,
  Comune[] | undefined
>;

const MILAN_AREAS: Record<string, { name: string; position: Position }> = {
  '20121': { name: 'Centro Storico', position: [45.472, 9.189] },
  '20122': { name: 'Duomo, Guastalla', position: [45.4615, 9.1975] },
  '20123': { name: "Sant'Ambrogio, Magenta", position: [45.4625, 9.176] },
  '20124': { name: 'Stazione Centrale, Repubblica', position: [45.483, 9.203] },
  '20125': { name: 'Greco, Melchiorre Gioia', position: [45.498, 9.208] },
  '20126': { name: 'Bicocca, Precotto', position: [45.517, 9.219] },
  '20127': { name: 'Turro, NoLo', position: [45.498, 9.224] },
  '20128': { name: 'Gorla, Crescenzago', position: [45.512, 9.233] },
  '20129': { name: 'Porta Venezia, Risorgimento', position: [45.472, 9.211] },
  '20131': { name: 'Loreto, Casoretto', position: [45.487, 9.223] },
  '20132': { name: 'Cimiano, Feltre', position: [45.499, 9.245] },
  '20133': { name: 'Città Studi', position: [45.476, 9.229] },
  '20134': { name: 'Lambrate, Ortica', position: [45.483, 9.245] },
  '20135': { name: 'Porta Romana, Porta Vittoria', position: [45.456, 9.209] },
  '20136': { name: 'Porta Ticinese, Bocconi', position: [45.45, 9.187] },
  '20137': { name: 'Calvairate, Corso Lodi', position: [45.454, 9.223] },
  '20138': { name: 'Rogoredo, Mecenate', position: [45.442, 9.249] },
  '20139': { name: 'Corvetto, Chiaravalle', position: [45.435, 9.222] },
  '20141': { name: 'Vigentino, Ripamonti', position: [45.433, 9.2] },
  '20142': { name: 'Barona, Gratosoglio', position: [45.425, 9.17] },
  '20143': { name: 'Navigli, Barona', position: [45.444, 9.17] },
  '20144': { name: 'Porta Genova, Solari', position: [45.456, 9.165] },
  '20145': { name: 'Sempione, Pagano', position: [45.475, 9.165] },
  '20146': { name: 'Bande Nere, Lorenteggio', position: [45.457, 9.145] },
  '20147': { name: 'Giambellino, Primaticcio', position: [45.454, 9.13] },
  '20148': { name: 'San Siro, QT8', position: [45.48, 9.135] },
  '20149': { name: 'Portello, Fiera', position: [45.483, 9.155] },
  '20151': { name: 'Gallaratese, Trenno', position: [45.496, 9.11] },
  '20152': { name: 'Baggio', position: [45.461, 9.09] },
  '20153': { name: 'Quinto Romano, Figino', position: [45.478, 9.085] },
  '20154': { name: 'Sarpi, Monumentale', position: [45.484, 9.174] },
  '20155': { name: 'Certosa, Ghisolfa', position: [45.493, 9.155] },
  '20156': { name: 'Villapizzone, Bovisa', position: [45.502, 9.147] },
  '20157': { name: 'Quarto Oggiaro', position: [45.513, 9.135] },
  '20158': { name: 'Bovisa, Dergano', position: [45.504, 9.17] },
  '20159': { name: 'Isola, Maciachini', position: [45.493, 9.188] },
  '20161': { name: 'Affori, Bruzzano', position: [45.521, 9.172] },
  '20162': { name: 'Niguarda', position: [45.517, 9.192] },
};

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z]/g, '');

function distance(a: string, b: string) {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);

  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }

  return previous[b.length];
}

const comuneName = (label: string) => label.slice(0, label.lastIndexOf(' ('));

const positionOf = ([, lat, lng]: Comune): Position | null =>
  lat !== undefined && lng !== undefined ? [lat, lng] : null;

function matchComune(candidates: Comune[], city: string | null) {
  if (candidates.length === 1) return candidates[0];

  const typed = normalize(city ?? '');
  if (typed.length < 3) return null;

  const names = candidates.map(([label]) => normalize(comuneName(label)));

  const exact = names.indexOf(typed);
  if (exact !== -1) return candidates[exact];

  const partial = candidates.filter(
    (_, index) => names[index].includes(typed) || typed.includes(names[index]),
  );
  if (partial.length === 1) return partial[0];

  const distances = names.map((name) => distance(name, typed));
  const best = Math.min(...distances);
  if (best <= 2 && distances.filter((value) => value === best).length === 1) {
    return candidates[distances.indexOf(best)];
  }

  return null;
}

function centroid(candidates: Comune[]): Position | null {
  const positions = candidates.flatMap((candidate) => {
    const position = positionOf(candidate);
    return position ? [position] : [];
  });
  if (positions.length === 0) return null;

  return [
    positions.reduce((sum, [lat]) => sum + lat, 0) / positions.length,
    positions.reduce((sum, [, lng]) => sum + lng, 0) / positions.length,
  ];
}

export function getProvenance(
  postalCode: string | null,
  city: string | null,
): Provenance | null {
  const cap = postalCode?.trim() ?? '';
  if (!/^\d{5}$/.test(cap)) return null;

  const candidates = comuniByCap[cap];
  if (!candidates) return { label: cap, position: null };

  const area = MILAN_AREAS[cap];
  if (area) {
    return {
      label: `${area.name}, ${candidates[0][0]}`,
      position: area.position,
    };
  }

  const comune = matchComune(candidates, city);
  if (comune) return { label: comune[0], position: positionOf(comune) };

  const [first] = candidates[0];
  return {
    label: `${cap}${first.slice(first.lastIndexOf(' ('))}`,
    position: centroid(candidates),
  };
}
