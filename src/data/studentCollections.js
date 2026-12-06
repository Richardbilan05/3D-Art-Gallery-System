const janicaFolder = [
  'images',
  'artworks',
  'ALDEA, JANICA A.-20261206T152417Z-1-001',
  'ALDEA, JANICA A',
]
  .map((segment) => encodeURIComponent(segment).replace(/%2C/gi, ','))
  .join('/')

const janicaAsset = (filename) => `/${janicaFolder}/${encodeURIComponent(filename).replace(/%2C/gi, ',')}`

const janicaWorks = [
  {
    id: 'student-06-janica-01',
    title: 'Sariling Wika’y Tangkilikin, Wikang Filipino Ibandera Natin!',
    artist: 'JANICA A. ALDEA',
    year: '2026',
    category: 'Tula · Pagtatangkilik sa sariling atin',
    medium: 'Poetry · PDF',
    mediaType: 'pdf',
    mediaUrl: janicaAsset('Artwork 1 - Sariling Wika’y Tangkilikin, Wikang Filipino Ibandera Natin! _ Tula para sa Pagtatangkilik sa Sariling Atin.pdf'),
    image: '/images/artworks/janica-work-01.svg',
    thumbnail: '/images/artworks/janica-work-01.svg',
    description: `Ang tulang ito ay nagpapahayag ng pagmamahal, pagpapahalaga, at pagtatanggol sa sariling wika bilang mahalagang bahagi ng pagkakakilanlan ng bawat Pilipino. Binibigyang-diin nito ang unti-unting paglimot ng ilan sa sariling wika dahil sa higit na pagtangkilik sa mga banyagang wika at kultura. Tinalakay rin nito ang kahalagahan ng mga katutubong wika, mga wikang panrehiyon, at Filipino Sign Language bilang mga wikang nararapat kilalanin at igalang. Higit pa sa simpleng paggamit ng salita, ipinapaalala ng akda na ang wika ay sumasalamin sa ating kultura, kasaysayan, at pagkakaisa. Sa pamamagitan ng tulang ito, hinihikayat ang bawat Pilipino na ipagmalaki, gamitin, at patuloy na tangkilikin ang sariling wika upang maipasa ito sa susunod na henerasyon.`,
  },
  {
    id: 'student-06-janica-02',
    title: 'Adbokasiya',
    artist: 'JANICA A. ALDEA',
    year: '2026',
    category: 'Spoken word poetry',
    medium: 'Video · MP4',
    mediaType: 'video',
    mediaUrl: janicaAsset('Artwork 2 - Adbokasiya_ Spoken Word Poetry.mp4'),
    image: '/images/artworks/janica-work-02.svg',
    thumbnail: '/images/artworks/janica-work-02.svg',
    description: `Ang spoken word poetry na ito ay isang masining na pagpapahayag ng paninindigan at malasakit sa mga suliraning kinakaharap ng lipunan. Sa pamamagitan ng pagbigkas, emosyon, at mga salitang naglalayong gumising ng kamalayan, ipinapakita ng akda na hindi sapat ang manatiling nakatingin lamang habang may mga problemang patuloy na nakaaapekto sa ating kapwa, lalo na sa kabataan. Binibigyang-diin nito na ang pagbabago ay nagsisimula sa pagkilala sa mga suliranin at pagkilos upang makahanap ng mga solusyon. Hinihikayat nito ang bawat isa, partikular ang kabataan, na gamitin ang kanilang tinig bilang instrumento ng kamalayan, pagkakaisa, at positibong pagbabago.`,
  },
  {
    id: 'student-06-janica-03',
    title: 'SELDA',
    artist: 'JANICA A. ALDEA',
    year: '2026',
    category: 'Short film',
    medium: 'Short film poster preview',
    mediaType: 'image',
    image: '/images/artworks/janica-work-03.svg',
    thumbnail: '/images/artworks/janica-work-03.svg',
    description: 'The SELDA poster is shown for this Render test. The original video file is not included in this deployment.',
  },
  {
    id: 'student-06-janica-04',
    title: 'PADUNUNGAN 2026',
    artist: 'JANICA A. ALDEA',
    year: '2026',
    category: 'Short-form video making',
    medium: 'Video · MP4',
    mediaType: 'video',
    mediaUrl: janicaAsset('Artwork 4 - PADUNUNGAN 2026_ Short Form Video Making.mp4'),
    image: '/images/artworks/janica-work-04.svg',
    thumbnail: '/images/artworks/janica-work-04.svg',
    description: `Ang maikling bidyong ito ay isang malikhaing pagsasalaysay na gumagamit ng mga eksena, tekstong biswal, at mga elementong pangmidya upang ilantad ang isang suliraning panlipunan. Ipinapakita nito ang ugnayan ng karanasan ng ordinaryong mamamayan sa mga isyu ng pamamahala, pananagutan, at paggamit ng pondo para sa mga programang pangkaginhawaan at pagtugon sa kalamidad. Sa pamamagitan ng pagsasama ng makatotohanang tagpo at impormasyong inilahad sa anyong digital na komunikasyon, binibigyang-diin ng bidyo ang kahalagahan ng transparency, katapatan, at pananagutan ng mga namumuno. Higit pa sa pagiging isang maikling bidyo, nagsisilbi itong paalala na mahalaga ang mapanuring pag-iisip at aktibong pakikilahok ng mamamayan sa mga usaping panlipunan.`,
  },
]

export const collectionsByStudentNumber = {
  6: janicaWorks,
}
