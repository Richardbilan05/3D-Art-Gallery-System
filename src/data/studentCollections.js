const janicaFolder = [
  'images',
  'artworks',
  'ALDEA, JANICA A.-20261206T152417Z-1-001',
  'ALDEA, JANICA A',
]
  .map((segment) => encodeURIComponent(segment).replace(/%2C/gi, ','))
  .join('/')

const janicaAsset = (filename) => `/${janicaFolder}/${encodeURIComponent(filename).replace(/%2C/gi, ',')}`
const janicaThumbnail = janicaAsset('Thumbnail.jpg')

export const janicaArtistProfile = {
  id: 'student-06-janica-profile',
  title: 'Meet the artist',
  artist: 'JANICA A. ALDEA',
  year: '2026',
  category: 'Artist profile',
  medium: 'Poet · Spoken word artist · Filmmaker',
  mediaType: 'artist-profile',
  isArtistProfile: true,
  description: `Janica is an artist who finds passion and fulfillment in expressing her thoughts, emotions, and perspectives through different forms of art. She has a deep love for writing poetry and performing spoken word poetry, where she transforms personal experiences, observations, and advocacies into meaningful words. For her, poetry is more than a form of creative expression; it is a powerful way to communicate ideas, share emotions, and give a voice to stories that deserve to be heard.\n\nAside from writing and poetry, she also enjoys creating videos, particularly transforming ideas into visual stories through creativity, storytelling, and media production. Her works reflect her interest in social issues, cultural identity, and the power of communication in raising awareness and inspiring others.\n\nAs an artist, Janica believes that every piece of art carries a story and a purpose. Whether through written words, spoken performances, or moving images, she aims to create works that go beyond aesthetics—works that encourage reflection, evoke emotions, and leave a meaningful impression on their audience. For her, art is not simply about creating something beautiful, but about making something that speaks, connects, and matters.`,
}

const jaslieFolder = ['images', 'artworks', 'YANZON, ERICA JASLIE S']
  .map((segment) => encodeURIComponent(segment).replace(/%2C/gi, ','))
  .join('/')

const jaslieAsset = (filename) => `/${jaslieFolder}/${encodeURIComponent(filename).replace(/%2C/gi, ',')}`
const jaslieThumbnail = jaslieAsset('Thumbnail.png')

const jaslieArtistDescription = 'Jaslie is an aspiring artist who uses art as a way to express personal experiences, emotions, and stories. Her works are inspired by everyday life, the people she meets, and the struggles she faces.'

const thankYouMotifs = [
  '<circle cx="428" cy="332" r="164" fill="none" stroke="ACCENT" stroke-width="2" opacity=".26"/><circle cx="428" cy="332" r="194" fill="none" stroke="ACCENT" stroke-width="1" opacity=".18"/>',
  '<path d="M88 460c105-76 183-76 288 0s183 76 392 0M88 492c105-76 183-76 288 0s183 76 392 0" fill="none" stroke="ACCENT" stroke-width="2" opacity=".3"/>',
  '<path d="M175 480c-12-66 19-114 76-133 9 54-17 103-76 133Zm78-50c6-59 44-95 99-95-10 53-43 85-99 95Zm354 47c-9-57 17-99 67-116 7 48-15 89-67 116Zm69-43c6-50 38-81 84-81-8 44-37 73-84 81Z" fill="none" stroke="ACCENT" stroke-width="2" opacity=".42"/>',
  '<path d="m150 438 54-94 54 94 54-94 54 94 54-94 54 94 54-94 54 94 54-94 54 94" fill="none" stroke="ACCENT" stroke-width="2" opacity=".28"/>',
]

export const createStudentThankYou = (studentNumber, studentName) => {
  const hue = (studentNumber * 47 + 24) % 360
  const accent = `hsl(${hue} 30% 43%)`
  const paper = `hsl(${hue} 32% 94%)`
  const motif = thankYouMotifs[studentNumber % thankYouMotifs.length].replaceAll('ACCENT', accent)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 856 656" role="img" aria-label="Thank you for spending time with my work."><rect width="856" height="656" fill="${paper}"/><rect x="28" y="28" width="800" height="600" rx="3" fill="none" stroke="${accent}" stroke-width="2" opacity=".58"/><rect x="42" y="42" width="772" height="572" rx="2" fill="none" stroke="${accent}" stroke-width="1" opacity=".24"/>${motif}<path d="M344 280h168" stroke="${accent}" stroke-width="1.5" opacity=".58"/><text x="428" y="348" text-anchor="middle" fill="#514a3f" font-family="Georgia, 'Times New Roman', serif" font-size="30" font-style="italic">Thank you for spending time with my work.</text></svg>`

  return {
    id: `student-${String(studentNumber).padStart(2, '0')}-thank-you`,
    title: 'Thank you for spending time with my work',
    artist: studentName.toLocaleUpperCase('en'),
    year: '2026',
    category: 'With gratitude',
    mediaType: 'image',
    image: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
    isThankYou: true,
    description: 'Thank you for spending time with my work.',
  }
}

const fullFrameArtworkPages = ({ id, title, artist, year = '2026', category, medium, image, description }) => [
  {
    id,
    title,
    artist,
    year,
    category,
    medium,
    mediaType: 'image',
    image,
    isFullFrameArtwork: true,
  },
  {
    id: `${id}-description`,
    title,
    artist,
    year,
    mediaType: 'description',
    isDescriptionPage: true,
    description,
  },
]

const fullFrameVideoPages = ({ id, title, artist, year = '2026', category, medium, mediaUrl, description }) => [
  {
    id,
    title,
    artist,
    year,
    category,
    medium,
    mediaType: 'video',
    mediaUrl,
    isFullFrameArtwork: true,
    isPreviewHidden: true,
  },
  {
    id: `${id}-description`,
    title,
    artist,
    year,
    mediaType: 'description',
    isDescriptionPage: true,
    description,
  },
]

const fullFramePdfPages = ({ id, title, artist, year = '2026', category, medium, pageImages, description }) => [
  ...pageImages.map((image, index) => ({
    id: `${id}-page-${String(index + 1).padStart(2, '0')}`,
    sequenceId: id,
    title,
    artist,
    year,
    category,
    medium,
    mediaType: 'image',
    image,
    isFullFrameArtwork: true,
  })),
  {
    id: `${id}-description`,
    title,
    artist,
    year,
    mediaType: 'description',
    isDescriptionPage: true,
    description,
  },
]

const janicaCover = {
  id: 'student-06-janica-cover',
  title: 'Janica A. Aldea',
  artist: 'JANICA A. ALDEA',
  year: '2026',
  category: 'Collection cover',
  medium: 'Poetry · Spoken word · Film',
  mediaType: 'image',
  image: janicaThumbnail,
  thumbnail: janicaThumbnail,
  isCollectionCover: true,
  description: 'A collection about language, identity, advocacy, and the stories that connect us.',
}

const janicaThankYou = {
  id: 'student-06-janica-thank-you',
  title: 'Thank you for spending time with my work',
  artist: 'JANICA A. ALDEA',
  year: '2026',
  category: 'With gratitude',
  medium: 'Thank you for spending time with my work',
  mediaType: 'image',
  image: '/images/artworks/janica-thank-you.svg',
  isThankYou: true,
  description: 'Thank you for spending time with my work.',
}

const janicaArtwork1Description = `Ang tulang ito ay nagpapahayag ng pagmamahal, pagpapahalaga, at pagtatanggol sa sariling wika bilang mahalagang bahagi ng pagkakakilanlan ng bawat Pilipino. Binibigyang-diin nito ang unti-unting paglimot ng ilan sa sariling wika dahil sa higit na pagtangkilik sa mga banyagang wika at kultura. Tinalakay rin nito ang kahalagahan ng mga katutubong wika, mga wikang panrehiyon, at Filipino Sign Language bilang mga wikang nararapat kilalanin at igalang. Higit pa sa simpleng paggamit ng salita, ipinapaalala ng akda na ang wika ay sumasalamin sa ating kultura, kasaysayan, at pagkakaisa. Sa pamamagitan ng tulang ito, hinihikayat ang bawat Pilipino na ipagmalaki, gamitin, at patuloy na tangkilikin ang sariling wika upang maipasa ito sa susunod na henerasyon.`

const janicaArtwork1Poem = `I
WIKA, isang salita, dalawang pantig,
Oo, isang salita lang ito, ngunit samu’t saring kahulugan ang lingid sa kaalaman ng mga tao.
Ito ba’y patungkol lamang sa aksyong berbal na kinagagamitan nito?
Tayong mga Pilipino, minsa’y nakakaligtaan ang saysay ng salitang ito.
Maaalala lamang sa t’wing tayo’y pinapangaralan ng ating mga guro sa Filipino,
Kaya kailangan nating buklatin ng mas malalim ang katuturan nito.

II
Isa, dalawa, tatlo, ilan sa mga salitang nabanggit ko’y halimbawa ng wikang meron tayo,
Apat, lima, anim, ngunit hindi pa rin natin magawang apresyahin ang wikang kinasanayan natin.
Pinagpipiyestahan ang mga iba’t ibang dialektong ibinibigkas, na pumapasok sa tenga natin,
Mas itinatangkilik pa ang mga wikang banyagang naririnig sa mga pelikulang pinapanood sa telebisyon.
Atensyo’y nakatuon sa mga bagay na walang namang saysay, kinakalimutang tangkilikin, kung anong meron tayo sa ating buhay,
Ito’y wikang nakabaon na parang pananim, nakakalimutang alalahanin, nakatago na lang sa dilim.

III
Wikang katutubong meron tayo, ‘di binibigyang pansin, parang ikaw sa crush mo, isa lang na hangin,
Kinakalimutan kung san ang pinagmulan, na dapat mas binibigyan ng kahalagahan.
Wikang Legazpeño, Daragueño, pati Cebuano, minsa’y pinagkakatuwaan dahil sa iba’t ibang tono na lumalabas sa bibig ng mga taong ito’y kinagisnan,
Ni hindi batid sa ating kaalaman, na ito ang pinagmulan, ng wikang ating kinasanayan maging sa kasalukuyan.
Maging ang pag gamit ng Filipino Sign Language ay pinupuna, pinagkakatuwaan, at pinag-uusapan pa ng iba,
Imbis napaigtingin, na nagsisilbing tulong natin, sa ating mga kapwa Pilipinong bingi, na hindi naman naiiba sa atin.

IV
Mga kapwa kong Pilipino, halina’t samahan niyo ako, na pausbungin, mas pakilalanin, at ipagsigawan sa buong mundo, ang wikang meron tayo,
Tayo’y magsama-sama’t, magkaisa na maging instrumento’t mabuting ehemplo, sa mga susunod na henerasyon sa bansang ito.
Ipagmalaki natin ang Wikang Katutubo’t Filipino Sign Language na angkin natin, at wag balewalain at isantabi na lang na parang damit mo na kinasawaan ng gamitin,
Ito’y makabuluhan at magiging instrumento’t solusyon na matamo ang katarungang panlipunan at kapayapaan na matagal ng naglaho sa bansang kinatatayuan natin.
Tayo’y isa sa pagbibigay kamalayan at mas mapahalagahan ang wikang ating kinasanayan na binalewala’t kinakaligtaan na dapat binabaon sa ating mga isipan,
Kaya aking wawakasin ang pagtatanghal ng pagbigkas ng aking isinulat na tula, sa simple lamang na salita
“Sariling wika’y tangkilikin, Wikang Filipino taas-noong ibandera natin!”
Janica Aldea 11 – St. Stephen`

const janicaArtwork1 = {
  id: 'student-06-janica-01',
  title: 'Sariling Wika’y Tangkilikin, Wikang Filipino Ibandera Natin!',
  artist: 'JANICA A. ALDEA',
  year: '2026',
  category: 'Tula · Pagtatangkilik sa sariling atin',
  medium: 'Poetry · Original composition',
  mediaType: 'poetry',
  isReadingArtwork: true,
  description: janicaArtwork1Poem,
  isPreviewHidden: true,
}

const janicaArtwork1DescriptionPage = {
  id: 'student-06-janica-01-description',
  title: janicaArtwork1.title,
  artist: janicaArtwork1.artist,
  year: janicaArtwork1.year,
  mediaType: 'description',
  isDescriptionPage: true,
  description: janicaArtwork1Description,
}

const janicaWorks = [
  janicaCover,
  janicaArtwork1,
  janicaArtwork1DescriptionPage,
  ...fullFrameVideoPages({
    id: 'student-06-janica-02',
    title: 'Adbokasiya',
    artist: 'JANICA A. ALDEA',
    year: '2026',
    category: 'Spoken word poetry',
    medium: 'Video · MP4',
    mediaUrl: janicaAsset('Artwork 2 - Adbokasiya_ Spoken Word Poetry.mp4'),
    description: `Ang spoken word poetry na ito ay isang masining na pagpapahayag ng paninindigan at malasakit sa mga suliraning kinakaharap ng lipunan. Sa pamamagitan ng pagbigkas, emosyon, at mga salitang naglalayong gumising ng kamalayan, ipinapakita ng akda na hindi sapat ang manatiling nakatingin lamang habang may mga problemang patuloy na nakaaapekto sa ating kapwa, lalo na sa kabataan. Binibigyang-diin nito na ang pagbabago ay nagsisimula sa pagkilala sa mga suliranin at pagkilos upang makahanap ng mga solusyon. Hinihikayat nito ang bawat isa, partikular ang kabataan, na gamitin ang kanilang tinig bilang instrumento ng kamalayan, pagkakaisa, at positibong pagbabago.`,
  }),
  ...fullFrameVideoPages({
    id: 'student-06-janica-03',
    title: 'Selda',
    artist: 'JANICA A. ALDEA',
    year: '2026',
    category: 'Freedom and sacrifice',
    medium: 'Short film · MP4',
    mediaUrl: janicaAsset('Artwork 3 - SELDA.mp4'),
    description: `Ang Selda ay isang likhang-sining na sumisimbolo sa karanasan ni Dr. Jose Rizal sa loob ng bilangguan, kung saan inilarawan ang kaniyang paghihirap, pangamba, at sakripisyo para sa kalayaan ng Pilipinas. Sa pamamagitan ng aking pagsasadula, nais kong katawanin ang isang taong pinagkaitan ng kalayaan dahil sa kaniyang paninindigan at pagmamahal sa sariling bayan. Ipinapakita nito ang kalagayan ng isang taong maaaring ikulong ang katawan, ngunit hindi kailanman kayang ikulong ang kaniyang mga ideya, paniniwala, at pagnanais na makamit ang pagbabago.\n\nAng pagkakakulong ni Rizal ay hindi lamang kuwento ng isang taong nawalan ng kalayaan, kundi kuwento rin ng napakalaking sakripisyong kaniyang ginawa para sa mga Pilipino. Sa kabila ng mga pagsubok, takot, at kawalan ng katiyakan sa kaniyang kinabukasan, nanindigan siya sa kaniyang mga paniniwala at ginamit ang kaniyang talino, panulat, at boses upang gisingin ang kamalayan ng mga Pilipino. Isinakripisyo niya ang kaniyang sariling kalayaan, mga pangarap, at maging ang kaniyang buhay para sa kinabukasan ng bansang kaniyang minamahal.\n\nSa pamamagitan ng Selda, nais kong ipakita na ang tunay na pagmamahal sa bayan ay hindi lamang nasusukat sa mga salitang binibitawan, kundi sa tapang na manindigan at sa kahandaang magsakripisyo para sa kapakanan ng iba. Ang bawat rehas ay sumisimbolo sa pang-aapi at pagsupil sa kalayaan, samantalang ang taong nasa loob nito ay kumakatawan sa mga indibidwal na hindi natatakot na ipaglaban ang katotohanan. Sa huli, ipinapaalala ng likhang-sining na maaaring wakasan ang buhay ng isang tao, ngunit hindi kailanman mabubura ang kaniyang mga ideya, paninindigan, at pagmamahal sa bayan. Tulad ni Jose Rizal, ang kaniyang mga sakripisyo ay mananatiling bahagi ng kasaysayan at magsisilbing inspirasyon sa mga susunod na henerasyon.`,
  }),
  ...fullFrameVideoPages({
    id: 'student-06-janica-04',
    title: 'PADUNUNGAN 2026',
    artist: 'JANICA A. ALDEA',
    year: '2026',
    category: 'Short-form video making',
    medium: 'Video · MP4',
    mediaUrl: janicaAsset('Artwork 4 - PADUNUNGAN 2026_ Short Form Video Making.mp4'),
    description: `Ang maikling bidyong ito ay isang malikhaing pagsasalaysay na gumagamit ng mga eksena, tekstong biswal, at mga elementong pangmidya upang ilantad ang isang suliraning panlipunan. Ipinapakita nito ang ugnayan ng karanasan ng ordinaryong mamamayan sa mga isyu ng pamamahala, pananagutan, at paggamit ng pondo para sa mga programang pangkaginhawaan at pagtugon sa kalamidad. Sa pamamagitan ng pagsasama ng makatotohanang tagpo at impormasyong inilahad sa anyong digital na komunikasyon, binibigyang-diin ng bidyo ang kahalagahan ng transparency, katapatan, at pananagutan ng mga namumuno. Higit pa sa pagiging isang maikling bidyo, nagsisilbi itong paalala na mahalaga ang mapanuring pag-iisip at aktibong pakikilahok ng mamamayan sa mga usaping panlipunan.`,
  }),
  janicaThankYou,
]

const jaslieCover = {
  id: 'student-02-jaslie-cover',
  title: 'Erica Jaslie S. Yanzon',
  artist: 'ERICA JASLIE S. YANZON',
  year: '2026',
  category: 'Collection cover',
  medium: 'Student artwork',
  mediaType: 'image',
  image: jaslieThumbnail,
  thumbnail: jaslieThumbnail,
  isCollectionCover: true,
  coverBio: jaslieArtistDescription,
  description: 'A collection of personal experiences, emotions, and stories.',
}

const jaslieArtworkPages = ({ number, title, image, category, description }) => {
  const id = `student-02-jaslie-${String(number).padStart(2, '0')}`
  const artist = 'ERICA JASLIE S. YANZON'
  const year = '2026'

  return [
    {
      id,
      title,
      artist,
      year,
      category,
      medium: 'Student artwork',
      mediaType: 'image',
      image,
      isFullFrameArtwork: true,
    },
    {
      id: `${id}-description`,
      title,
      artist,
      year,
      mediaType: 'description',
      isDescriptionPage: true,
      description,
    },
  ]
}

const jaslieWorks = [
  jaslieCover,
  ...jaslieArtworkPages({
    number: 1,
    title: 'Memories Made at Cafe Fabrika',
    category: 'Friendship and memory',
    image: jaslieAsset('Artwork 1 - Memories Made at Cafe Fabrika.png'),
    description: 'It represents our work immersion experience in a café. The cats symbolize my friends and I, as well as the friendship we built along the way. The colors reflect the fun and happy moments we shared. It reminds us to enjoy every experience, meet new people, learn new things, and treasure the memories we create together.',
  }),
  ...jaslieArtworkPages({
    number: 2,
    title: 'The Era’s Tour (Jas Version)',
    category: 'Concert-inspired artwork',
    image: jaslieAsset('Artwork 2 - The Era’s Tour (Jas Version).png'),
    description: 'The artwork is inspired by my favorite artist’s concert, but with my own version and creativity. I used the concert as my inspiration to make it unique and something I can call my own.',
  }),
  ...jaslieArtworkPages({
    number: 3,
    title: 'Almost Perfect',
    category: 'Personal reflection',
    image: jaslieAsset('Artwork 3 - Almost Perfect_.png'),
    description: 'It shows how people see me as someone who seems to have everything. But behind that is a person who also struggles, has doubts, and feels lost sometimes. It shows that no matter how perfect someone may seem on the outside, there is always a side of them that others don’t get to see.',
  }),
  ...jaslieArtworkPages({
    number: 4,
    title: 'Pagod',
    category: 'Student life',
    image: jaslieAsset('Artwork 4 - Pagod.jpg'),
    description: 'It shows a student resting her head on her desk, representing the tiredness and pressure of being a student. It shows the struggles she faces both inside and outside school. Despite the exhaustion and challenges, she continues to push through and do her best. It reminds us that students carry struggles that are not always seen by others.',
  }),
  {
    id: 'student-02-jaslie-thank-you',
    title: 'Thank you for spending time with my work',
    artist: 'ERICA JASLIE S. YANZON',
    year: '2026',
    category: 'With gratitude',
    medium: 'Thank you for spending time with my work',
    mediaType: 'image',
    image: '/images/artworks/jaslie-thank-you.svg',
    isThankYou: true,
    description: 'Thank you for spending time with my work.',
  },
]

const jersonFolder = ['images', 'artworks', 'Equipado Jerson']
  .map((segment) => encodeURIComponent(segment).replace(/%2C/gi, ','))
  .join('/')

const jersonAsset = (filename) => `/${jersonFolder}/${encodeURIComponent(filename).replace(/%2C/gi, ',')}`
const jersonArtist = 'JERSON EQUIPADO'

const jersonArtistProfile = {
  id: 'student-03-jerson-profile',
  title: 'Meet the artist',
  artist: jersonArtist,
  year: '2026',
  category: 'Artist profile',
  medium: 'Casual artist · Visual storytelling',
  mediaType: 'artist-profile',
  isArtistProfile: true,
  description: `Jerson is a casual artist who views art simply as a way to pass the time, treating it as a relaxing hobby rather than something he needs to master perfectly. He focuses on the quiet happiness of creating, finding joy in the process of making things instead of worrying about how good the final result looks. For him, art doesn’t need to be perfect; as long as he is dedicated and gives his best, it is already good enough.`,
}

const jersonCover = {
  id: 'student-03-jerson-cover',
  title: 'Jerson Equipado',
  artist: jersonArtist,
  year: '2026',
  category: 'Collection cover',
  medium: 'Student artwork',
  mediaType: 'image',
  image: jersonAsset('Thumbnail.jpg'),
  thumbnail: jersonAsset('Thumbnail.jpg'),
  isCollectionCover: true,
  coverBio: jersonArtistProfile.description,
}

const jersonThankYou = createStudentThankYou(3, jersonArtist)

const jersonWorks = [
  jersonCover,
  ...fullFrameArtworkPages({
    id: 'student-03-jerson-01',
    title: 'Hush',
    artist: jersonArtist,
    year: '2026',
    category: 'Silence and persuasion',
    medium: 'Monochrome poster design',
    image: jersonAsset('ARTWORK NO. 1 -HUSH.png'),
    description: `The poster uses high-contrast monochrome tones and dramatic side lighting to show the contrast between inner focus and outside distractions. The vertical, glowing title HUSH stands out in the dark as a symbol of the strength found in silence, while the side-profile portrait looking into open dark space represents calmness rather than performance. Hush is a reminder that persuasion does not always require a voice. We live in a world full of noise, yet our quietest actions often leave the strongest impression.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-03-jerson-02',
    title: 'Mayon at Golden Hour',
    artist: jersonArtist,
    year: '2026',
    category: 'Landscape illustration',
    medium: 'Colored illustration',
    image: jersonAsset('ARTWORK NO. 2 -MAYON AT GOLDEN HOUR_.jpg'),
    description: `A colorful drawing of Mayon Volcano divided into three layers. In the foreground, green grass and a low fence line the bottom. In the middle ground, a bright striped building sits beside green trees and tall palms under the red setting sun. In the background, blue Mayon Volcano rises with light smoke against a bright orange sunset and deep blue sky.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-03-jerson-03',
    title: 'Moonlight',
    artist: jersonArtist,
    year: '2026',
    category: 'Nightscape',
    medium: 'Photography',
    image: jersonAsset('ARTWORK NO.3 - MOONLIGHT_.jpg'),
    description: `A quiet night photo showing a bright full moon behind soft clouds in a dark sky, shining a warm path of moonlight across the dark water below, with tiny, faint lights glowing in the distance.`,
  }),
  ...fullFrameVideoPages({
    id: 'student-03-jerson-04',
    title: 'Ingkudan',
    artist: jersonArtist,
    year: '2026',
    category: 'Friendship and memory',
    medium: 'Video · MP4',
    mediaUrl: jersonAsset('ARTWORK NO. 4 - INGKUDAN.mp4'),
    description: `It’s about a special friend—someone who suddenly vanished, taking all our happy memories along with them. Now, I’m left wondering if those joyful times we shared will ever come back.`,
  }),
  jersonThankYou,
]

const reaFolder = ['images', 'artworks', 'BALLADOLID, REA MAE']
  .map((segment) => encodeURIComponent(segment).replace(/%2C/gi, ','))
  .join('/')

const reaAsset = (filename) => `/${reaFolder}/${encodeURIComponent(filename).replace(/%2C/gi, ',')}`
const reaArtist = 'REA MAE BALLADOLID'

const reaArtistDescription = `Rea is an expressive artist who finds beauty in the quiet, everyday moments that people often overlook. Her artworks center on connection and the simple truths hidden in ordinary life. She believes art does not need to be loud or complicated; sometimes the most meaningful works are those that speak softly and straight to the heart.`

const reaCover = {
  id: 'student-04-rea-cover',
  title: 'Rea Mae Balladolid',
  artist: reaArtist,
  year: '2026',
  category: 'Collection cover',
  medium: 'Student artwork',
  mediaType: 'image',
  image: reaAsset('Thumbnail.png'),
  thumbnail: reaAsset('Thumbnail.png'),
  isCollectionCover: true,
  coverBio: reaArtistDescription,
}

const reaThankYou = createStudentThankYou(4, reaArtist)

const reaWorks = [
  reaCover,
  ...fullFrameArtworkPages({
    id: 'student-04-rea-01',
    title: 'The Heart’s Reach',
    artist: reaArtist,
    year: '2026',
    category: 'Love and connection',
    medium: 'Student artwork',
    image: reaAsset('ARTWORK 1_ The Heart’s Reach.jpg'),
    description: `“Our heart doesn’t beat only for itself—it connects everything.” A beating heart sends countless branches outward, representing how love, emotion, and connection flow through every part of who we are. It reminds us that the heart is more than an organ: it is the center of our humanity and a deep connection to everything around us.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-04-rea-02',
    title: 'Balanced by Choice',
    artist: reaArtist,
    year: '2026',
    category: 'Logic and emotion',
    medium: 'Student artwork',
    image: reaAsset('ARTWORK 2_ Balanced by Choice.jpg'),
    description: `“Sometimes we control our mind and heart; sometimes they control us.” A hand holds the brain and heart by delicate strings like puppets in balance. The artwork represents the constant interplay between logic and emotion, and suggests that wisdom comes from learning to guide them together rather than choosing one over the other.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-04-rea-03',
    title: 'Through Others’ Eyes: The Mirror I Call Me',
    artist: reaArtist,
    year: '2026',
    category: 'Identity and relationships',
    medium: 'Student artwork',
    image: reaAsset('ARTWORK 3_ Through Other_s Eyes_ The Mirror I Call Me.png'),
    description: `This poster reflects symbolic interactionism: we come to know ourselves through the way we see ourselves reflected in others. A figure seen from behind faces a larger portrait of themself, showing how identity is shaped by the connections and relationships we share. With every connection, part of who we are is gradually formed.`,
  }),
  reaThankYou,
]

const nhecaFolder = ['images', 'artworks', 'GONZALES, NHECA P']
  .map((segment) => encodeURIComponent(segment).replace(/%2C/gi, ','))
  .join('/')

const nhecaAsset = (filename) => `/${nhecaFolder}/${encodeURIComponent(filename).replace(/%2C/gi, ',')}`
const nhecaArtist = 'NHECA P. GONZALES'

const nhecaArtistProfile = {
  id: 'student-05-nheca-profile',
  title: 'Meet the artist',
  artist: nhecaArtist,
  year: '2026',
  category: 'Artist profile',
  medium: 'Drawing · Watercolor · Digital collage',
  mediaType: 'artist-profile',
  isArtistProfile: true,
  description: `Nheca's collection moves between portrait sketches, memories, student life, familiar everyday subjects, and Bicol landscapes. Working with pencil, watercolor, acrylic markers, and digital collage, she turns people, places, and personal interests into images that carry meaning. Her works bring together observation, experimentation, and a growing record of her creative journey.`,
}

const nhecaCover = {
  id: 'student-05-nheca-cover',
  title: 'Nheca P. Gonzales',
  artist: nhecaArtist,
  year: '2026',
  category: 'Collection cover',
  medium: 'Student artwork',
  mediaType: 'image',
  image: nhecaAsset('Thumbnail.png'),
  thumbnail: nhecaAsset('Thumbnail.png'),
  isCollectionCover: true,
}

const nhecaThankYou = createStudentThankYou(5, nhecaArtist)

const nhecaWorks = [
  nhecaCover,
  ...fullFrameArtworkPages({
    id: 'student-05-nheca-01',
    title: 'Nheca’s Old Drawings on the Wall',
    artist: nhecaArtist,
    category: 'Drawing and digital collage',
    medium: 'Charcoal and pencil drawings, digitally arranged in Canva',
    image: nhecaAsset('ARTWORK 1_NHECA_S OLD DRAWINGS ON THE WALL.png'),
    description: `This digital collage brings together Nheca’s old pencil portraits, character sketches, and doodles. Torn-paper edges and tape designs sit on a gray background, turning her earlier practice drawings into a display of her growth and progress as an artist.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-05-nheca-02',
    title: 'Unseen Side',
    artist: nhecaArtist,
    category: 'Student life and personal struggles',
    medium: 'Digital movie poster',
    image: nhecaAsset('ARTWORK 2_UNSEEN SIDE (MOVIE POSTER).png'),
    description: `The poster combines photographs, dark backgrounds, lighting, and text to show the different emotions and experiences of a college student behind everyday school life. The school uniform represents her student identity, while images of her studying at home reveal personal struggles and responsibilities. It reminds viewers that what we see on the outside may not tell the whole story; every student has a side others may not see or understand.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-05-nheca-03',
    title: 'Old Slippers',
    artist: nhecaArtist,
    category: 'Memory and everyday life',
    medium: 'Oil pastel, colored pencil, and acrylic marker',
    image: nhecaAsset('ARTWORK 3_OLD SLIPPERS.jpg'),
    description: `A pair of old slippers is surrounded by musical notes, trees, and a small house. The artwork shows how simple, ordinary objects can hold special memories and meaning, reminding us of past experiences.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-05-nheca-04',
    title: 'Oppa Side Perspective',
    artist: nhecaArtist,
    category: 'Portrait study',
    medium: 'Graphite pencil on sketchpad paper',
    image: nhecaAsset('ARTWORK 4_OPPA SIDE PERSPECTIVE _.jpg'),
    description: `A side-profile portrait drawn in a deliberately not-quite-realistic style. Sketching, shading, and hatching build its lines, form, value, and texture.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-05-nheca-05',
    title: 'Side Happy Expression',
    artist: nhecaArtist,
    category: 'Portrait sketch',
    medium: 'Graphite pencil on sketchpad paper',
    image: nhecaAsset('ARTWORK 5_SIDE HAPPY EXPRESSION_.jpg'),
    description: `A side-profile portrait sketch made with graphite pencil. Shading and hatching bring out the line, form, value, and texture of the subject.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-05-nheca-06',
    title: 'Behind the Feline',
    artist: nhecaArtist,
    category: 'Portrait and the human–animal bond',
    medium: 'Graphite pencil sketch',
    image: nhecaAsset('ARTWORK 6_Behind the Feline.jpg'),
    description: `This drawing shows a girl holding a cat close to her face. It represents the special bond between a person and a pet.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-05-nheca-07',
    title: 'A Not So Perfect Beauty',
    artist: nhecaArtist,
    category: 'Portrait sketch',
    medium: 'Graphite pencil on sketchpad paper',
    image: nhecaAsset('ARTWORK 7_A NOT SO PERFECT BEAUTY_.jpg'),
    description: `A front-facing portrait uses pencil shading to add depth and detail to the face. The drawing celebrates the beauty of a simple portrait.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-05-nheca-08',
    title: 'View of Mayon in BU Oval',
    artist: nhecaArtist,
    category: 'Landscape and place',
    medium: 'Watercolor and black marker on vellum board',
    image: nhecaAsset('ARTWORK 8_ VIEW OF MAYON IN BU OVAL _.jpg'),
    description: `A watercolor landscape of BU Oval features the grandstand, ground, fence, lamppost, trees, and Mayon Volcano in the background. Different lines, shapes, forms, colors, and textures make the scene feel realistic. Blue colors the sky, green the trees and grass, and gray, blue, and black the volcano, while the grandstand follows its familiar colors. The work expresses appreciation for BU Oval and its surroundings.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-05-nheca-09',
    title: 'Gayon Kan Bicol',
    artist: nhecaArtist,
    category: 'Bicol culture and photography',
    medium: 'Watercolor, coloring materials, and acrylic markers',
    image: nhecaAsset('ARTWORK 9_GAYON KAN BICOL_ An Photo Art Exhibition.jpg'),
    description: `A self-portrait, camera, filmstrip, and Bicol scenery come together in this exhibition poster celebrating photography and the beauty of the Bicol Region. Movement in the filmstrip guides the viewer’s eye; white space keeps the design clean, and contrast helps the colors, objects, and words stand out. The work encourages appreciation of Bicol’s places, culture, and identity.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-05-nheca-10',
    title: 'Color Wheel',
    artist: nhecaArtist,
    category: 'Color and shape',
    medium: 'Acrylic markers on Oslo paper',
    image: nhecaAsset('ARTWORK 10_COLOR WHEEL_.jpg'),
    description: `An original color wheel made with acrylic markers on Oslo paper. It explores color and shape through coloring, outlining, and labeling.`,
  }),
  nhecaThankYou,
]

const rheadelFolder = ['images', 'artworks', 'ARENA, RHEADEL LL']
  .map((segment) => encodeURIComponent(segment).replace(/%2C/gi, ','))
  .join('/')

const rheadelAsset = (filename) => `/${rheadelFolder}/${encodeURIComponent(filename).replace(/%2C/gi, ',')}`
const rheadelArtist = 'RHEADEL LL ARENA'
const rheadelThumbnail = rheadelAsset('Thumbnail.jpg')

const rheadelArtistProfile = {
  id: 'student-07-rheadel-profile',
  title: 'Meet the artist',
  artist: rheadelArtist,
  year: '2026',
  category: 'Artist profile',
  medium: 'Hair and makeup styling · Bouquet making',
  mediaType: 'artist-profile',
  isArtistProfile: true,
  description: `Rhea is an aspiring artist who finds inspiration in the beauty of creativity and the joy of making things by hand. She enjoys exploring different forms of artistic expression, particularly hair and makeup styling and bouquet making. These creative activities let her experiment with styles, colors, designs, and details while turning simple ideas into something beautiful and meaningful.\n\nFor her, art is not limited to paintings, drawings, or traditional forms of creation. It can also be found in everyday activities that require imagination, patience, and a personal touch. Whether styling someone’s hair and makeup for a special occasion or carefully arranging flowers into a bouquet, she sees each creation as an opportunity to express her artistic side. She believes beauty can be found in the smallest details and that every handmade creation carries its own story. Through her work, she hopes to discover new interests, develop her creativity, and appreciate the ways art can bring happiness, inspiration, and meaning to everyday life.`,
}

const rheadelCover = {
  id: 'student-07-rheadel-cover',
  title: 'Rheadel LL Arena',
  artist: rheadelArtist,
  year: '2026',
  category: 'Collection cover',
  medium: 'Student exhibition',
  mediaType: 'image',
  image: rheadelThumbnail,
  thumbnail: rheadelThumbnail,
  isCollectionCover: true,
}

const rheadelThankYou = createStudentThankYou(7, rheadelArtist)

const rheadelWorks = [
  rheadelCover,
  ...fullFramePdfPages({
    id: 'student-07-rheadel-01',
    title: 'The Beauty of Expression',
    artist: rheadelArtist,
    category: 'Hair and makeup styling',
    medium: 'Creative styling',
    pageImages: [
      rheadelAsset('Art 1_ The Beauty of Expression.png'),
      rheadelAsset('Art 1_ The Beauty of Expression next page.png'),
    ],
    description: `Hair and makeup are creative activities Rhea genuinely enjoys. She loves doing her sister’s hair and makeup for special occasions, especially school parades and other events. Choosing makeup that complements her features and creating hairstyles lets Rhea experiment with different styles. She enjoys seeing simple touches bring out someone’s confidence. More than a hobby, each look is a way to express her artistic side and show love and support for her sister.`,
  }),
  ...fullFramePdfPages({
    id: 'student-07-rheadel-02',
    title: 'Petals and Passion',
    artist: rheadelArtist,
    category: 'Bouquet making',
    medium: 'Handmade floral arrangement',
    pageImages: [
      rheadelAsset('Art 2_ Petals and Passion.png'),
      rheadelAsset('Art 2_ Petals and Passion next page.png'),
    ],
    description: `Bouquet making turns creativity into something people can see, feel, and appreciate. Different flowers, colors, wrappers, and embellishments are carefully combined, with attention to each flower’s placement and the details that complete the design. The freedom to experiment makes every arrangement unique. More than arranging flowers, it is a way to express emotions through art.`,
  }),
  rheadelThankYou,
]

const airineFolder = ['images', 'artworks', 'BONGALONTA, AIRINE L']
  .map((segment) => encodeURIComponent(segment).replace(/%2C/gi, ','))
  .join('/')

const airineAsset = (filename) => `/${airineFolder}/${encodeURIComponent(filename).replace(/%2C/gi, ',')}`
const airineArtist = 'AIRINE L. BONGALONTA'
const airineArtistDescription = `Airine L. Bongalonta is a 19-year-old Broadcasting student at Bicol University whose creative works are rooted in her fascination with people and the stories they carry. Working through visual arts and writing, she explores the emotions, memories, experiences, and perspectives that often go unnoticed in everyday life, believing that what is overlooked can sometimes reveal the most about who we are. For her, creating is an act of preservation, a way of holding onto memories, voices, and pieces of humanity that might otherwise be lost to time. She hopes to transform fleeting experiences into lasting narratives that allow others to pause, reflect, and recognize fragments of their own story within them.`

const airineArtistProfile = {
  id: 'student-08-airine-profile',
  title: 'Meet the artist',
  artist: airineArtist,
  year: '2026',
  category: 'Artist profile',
  medium: 'Broadcasting student · Visual art · Writing',
  mediaType: 'artist-profile',
  isArtistProfile: true,
  description: airineArtistDescription,
}

const airineCover = {
  id: 'student-08-airine-cover',
  title: 'Airine L. Bongalonta',
  artist: airineArtist,
  year: '2026',
  category: 'Collection cover',
  medium: 'Student artwork',
  mediaType: 'image',
  image: airineAsset('Thumbnail.jpg'),
  thumbnail: airineAsset('Thumbnail.jpg'),
  isCollectionCover: true,
}

const airineThankYou = createStudentThankYou(8, airineArtist)

const airineWorks = [
  airineCover,
  ...fullFrameArtworkPages({
    id: 'student-08-airine-01',
    title: 'The Last Note',
    artist: airineArtist,
    category: 'Social performance and hidden struggles',
    medium: 'Digital movie poster',
    image: airineAsset('Artwork 1 - THE LAST NOTE.jpg'),
    description: `Inspired by Erving Goffman's dramaturgical analysis, this poster considers the difference between the capable image a student presents and the exhaustion, procrastination, and low motivation that can remain unseen. Its school uniform, thought bubble, and academic checklist point to student responsibilities and personal struggles. Warm colors and soft lighting create a familiar atmosphere while drawing attention to the pressure of balancing school and personal life.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-08-airine-02',
    title: 'The Cost of Relief',
    artist: airineArtist,
    category: 'Public information and everyday life',
    medium: 'Public information material',
    image: airineAsset('Artwork 2 - THE COST OF RELIEF.jpg'),
    description: `This public information artwork considers how the suspension of excise tax on LPG and kerosene affects Filipino households. Newspaper-inspired layouts, symbolic imagery, and fuel-related elements connect government decisions with everyday realities. It invites viewers to learn about the issue and take part in public conversation.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-08-airine-03',
    title: 'Stories Beyond the Eruption',
    artist: airineArtist,
    category: 'Displacement and resilience',
    medium: 'Art card',
    image: airineAsset('Artwork 3 - STORIES BEYOND THE ERUPTION (ART CARD.png'),
    description: `This art card tells the story of an evacuee who continues learning amid displacement. The volcano represents the challenges faced by the community, while the personal testimony brings attention to people's strength and experiences. It looks beyond disaster itself to the human stories that might otherwise go unheard.`,
  }),
  ...fullFramePdfPages({
    id: 'student-08-airine-04',
    title: 'The Historical Roots of Anislag',
    artist: airineArtist,
    category: 'Community history and identity',
    medium: 'Digital publication',
    pageImages: [
      airineAsset('Artwork 4.png'),
      airineAsset('Artwork 5.png'),
    ],
    description: `This work traces the origins, leadership, traditions, and religious foundations of Anislag. It preserves the community's collective memory and explores how local history helps shape a shared identity.`,
  }),
  ...fullFramePdfPages({
    id: 'student-08-airine-06',
    title: 'The Parish of Our Lady of Salvation',
    artist: airineArtist,
    category: 'Parish history and community',
    medium: 'Digital publication',
    pageImages: [
      airineAsset('Artwork 6.png'),
      airineAsset('Artwork 7.png'),
    ],
    description: `This visual history follows the story of the Parish of Our Lady of Salvation through archival photographs, community milestones, and its growth over time. It presents the parish as a place of faith, leadership, and shared memory in Anislag.`,
  }),
  {
    id: 'student-08-airine-05',
    title: 'Till Death Dares Not Pull Us Apart',
    artist: airineArtist,
    year: '2026',
    category: 'Love beyond mortality',
    medium: 'Literary piece · Poetry',
    mediaType: 'poetry',
    isReadingArtwork: true,
    isPreviewHidden: true,
    description: `I've always believed how the phrase "till death do us part" was sacred-romantic in its purest form. It's a promise we often hear during weddings-a vow that is filled with meaning, created to express the depth of someone's love for another.

They say love is something synonymous to breathing-constant and vital. But the love I carry for you doesn't end where breath does.

And if one day heaven decides to take me away from you, while the stars bear witness, remember-I'd still chase you through infinite silence.

They say love endures-that only death dares to part it. But mine defies not only the distance between us, the silence that stills us, the language you speak, or the air you breathe. It reaches further-beyond the grave.

I'd crawl into your memory and hold your hands longer than I've ever lived. I'd long for your existence, just as your name lingers beneath my skin, even beyond death.

Maybe "till death do us part" is sacred-romantic, and even timeless. But even such a phrase can't hold the weight of the love I have for you.

My love stretches beyond its limits-for I'll love you so deeply, till death dares not pull us apart.`,
  },
  airineThankYou,
]

const francheskaFolder = ['images', 'artworks', 'COBILLA, FRANCHESKA NELSHANE']
  .map((segment) => encodeURIComponent(segment).replace(/%2C/gi, ','))
  .join('/')

const francheskaAsset = (filename) => `/${francheskaFolder}/${encodeURIComponent(filename).replace(/%2C/gi, ',')}`
const francheskaArtist = 'FRANCHESKA NELSHANE COBILLA'
const francheskaArtistDescription = `Francheska Nelshane Cobilla is a creative individual who enjoys expressing herself through writing, storytelling, and different forms of art. She finds inspiration in everyday experiences, personal memories, and the people around her. She loves exploring new ideas and turning simple moments into meaningful creations. Through her works, she hopes to share stories, express emotions, and show her creativity in her own way.`

const francheskaCover = {
  id: 'student-09-francheska-cover',
  title: 'Francheska Nelshane Cobilla',
  artist: francheskaArtist,
  year: '2026',
  category: 'Collection cover',
  medium: 'Student artwork',
  mediaType: 'image',
  image: francheskaAsset('Thumbnail.PNG'),
  thumbnail: francheskaAsset('Thumbnail.PNG'),
  isCollectionCover: true,
  coverBio: francheskaArtistDescription,
}

const francheskaPosterDescription = {
  id: 'student-09-francheska-01-description',
  title: 'Artwork 1',
  artist: francheskaArtist,
  year: '2026',
  mediaType: 'description',
  isDescriptionPage: true,
  description: `10 Things I Hate About Academics is a student-made movie poster inspired by the everyday experiences and struggles of college life. Based on Erving Goffman's Dramaturgical Analysis, it illustrates the difference between a student's front stage, where they appear responsible and capable, and backstage, where exhaustion, procrastination, and lack of motivation are hidden. The poster incorporates different elements of art, such as line, shape, color, value, texture, and space, through the school uniform, yellow pad, handwritten thought bubble, and academic checklist, which represent student responsibilities and personal struggles. The warm beige colors, soft lighting, and arrangement of visual elements create a familiar atmosphere while emphasizing the contrast between academic expectations and reality. Overall, the poster portrays the pressure of balancing academic responsibilities and personal life, showing that behind every seemingly capable student is someone who is also struggling to keep up.`,
}

const francheskaThankYou = createStudentThankYou(9, francheskaArtist)

const francheskaWorks = [
  francheskaCover,
  {
    id: 'student-09-francheska-01',
    title: 'The Last Note',
    artist: francheskaArtist,
    year: '2026',
    category: 'Student life and unseen struggles',
    medium: 'Movie poster',
    mediaType: 'image',
    image: `${francheskaAsset('Artwork 1 - Movie Poster.png')}?v=2c92f3b0`,
    isFullFrameArtwork: true,
    description: francheskaPosterDescription.description,
  },
  francheskaPosterDescription,
  ...fullFramePdfPages({
    id: 'student-09-francheska-02',
    title: 'Captions',
    artist: francheskaArtist,
    category: 'Writing and campus stories',
    medium: 'Writing collection',
    pageImages: [
      francheskaAsset('Artwork 2 - Captios.jpg'),
      francheskaAsset('Artwork 2 - Captios next page.jpg'),
    ],
    description: `This collection brings together Francheska's published social media captions and campus publication work. It includes an encouraging graduation message, a sports report about College of Arts and Letters athletes, video segment credits, and reflections for All Saints' Day and Holy Monday. The pieces show how writing can shift in style to meet different messages and audiences, while sharing stories, recognizing achievements, and connecting with others.`,
  }),
  ...fullFrameVideoPages({
    id: 'student-09-francheska-03',
    title: 'Memories',
    artist: francheskaArtist,
    category: 'Friendship and nostalgia',
    medium: 'Student music video · MP4',
    mediaUrl: francheskaAsset('Artwork 3 - Memories_.mp4'),
    description: `Set around a school and classroom, this student-made music video follows friends walking together, sharing laughter, looking through old photographs and letters, and keeping small keepsakes in a box labeled “Memories.” Inspired by Ed Sheeran's Photograph, it uses familiar moments and visual details to evoke friendship, school life, and nostalgia.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-09-francheska-04',
    title: 'Studios Broadcast',
    artist: francheskaArtist,
    category: 'Communication and class identity',
    medium: 'Logo design',
    image: francheskaAsset('Artwork 4 - 2B Logo.png'),
    description: `Studios Broadcast is a logo designed for BA Broadcasting 2B (Class of 2025) to represent our identity and connection as a block. It features a microphone surrounded by a headphone, symbolizing the importance of speaking, listening, and sharing stories in the field of broadcasting. The purple color represents our identity as BU Broadcasters, as it is the official color of Balangibog, our campus based organization that we are part of. The bold typography makes the logo stand out, while the “est. 2025” represents the year our class started building its own identity. So, the logo reflects our shared passion for communication, creativity, and storytelling, which bring us together as future media practitioners.`,
  }),
  francheskaThankYou,
]

const princessFolder = ['images', 'artworks', 'LLONA, MA. ANGELA PRINCESS']
  .map((segment) => encodeURIComponent(segment).replace(/%2C/gi, ','))
  .join('/')

const princessAsset = (filename) => `/${princessFolder}/${encodeURIComponent(filename).replace(/%2C/gi, ',')}`
const princessArtist = 'MA. ANGELA PRINCESS LLONA'
const princessArtistDescription = `Princess is an artist at heart who finds joy in expressing herself through colors and creativity. With a love for painting, she enjoys turning simple ideas into something beautiful and meaningful. Art has always been one of her favorite ways to explore her imagination and bring her ideas to life.\n\nLately, she has discovered another side of her creativity through baking and cooking. What started as a growing interest has become a new passion, allowing her to create not only through art but also through flavors and food. Whether she's holding a paintbrush or experimenting in the kitchen, Princess believes that creativity has no limits and that every creation carries a little piece of herself.`

const princessCover = {
  id: 'student-10-princess-cover',
  title: 'Ma. Angela Princess Llona',
  artist: princessArtist,
  year: '2026',
  category: 'Collection cover',
  medium: 'Student artwork',
  mediaType: 'image',
  image: princessAsset('thumbnail.jpg'),
  thumbnail: princessAsset('thumbnail.jpg'),
  isCollectionCover: true,
  coverBio: princessArtistDescription,
}

const princessThankYou = createStudentThankYou(10, princessArtist)

const princessWorks = [
  princessCover,
  ...fullFramePdfPages({
    id: 'student-10-princess-01',
    title: 'My Mini Donuts',
    artist: princessArtist,
    category: 'Small business and entrepreneurship',
    medium: 'Student business project',
    pageImages: [
      princessAsset('ARTWORK 1.png'),
      princessAsset('ARTWORK 1 NEXT PAGE.png'),
    ],
    description: `Last September, Princess and her boyfriend planned a small business to earn extra allowance. They borrowed a donut maker from her cousins and started with ₱500 for ingredients. Although they lost money at first, they kept going until they could buy their own donut maker. Their first order was 50 mini donuts for ₱500, and a friend's order sold out the rest. They now accept orders and flavor suggestions. Their original mini donuts come in dark chocolate and white chocolate, with mix marshmallow, brown sprinkles, mixed sprinkles, and dark chocolate chips as toppings.`,
  }),
  ...fullFramePdfPages({
    id: 'student-10-princess-02',
    title: 'My Artworks',
    artist: princessArtist,
    category: 'Painting and drawing',
    medium: 'Acrylic paint, oil pastel, and acrylic marker',
    pageImages: [
      princessAsset('ARTWORK 2.jpg'),
      princessAsset('ARTWORK 2 NEXT PAGE .jpg'),
    ],
    description: `This page gathers some of Princess's favorite artworks. She used acrylic paint and oil pastel on the first piece, an acrylic marker on the second, oil pastel and acrylic paint on the third, and acrylic paint on the fourth. Painting and drawing help her relax and find peace. Even while she is still learning, she enjoys making art.`,
  }),
  ...fullFramePdfPages({
    id: 'student-10-princess-03',
    title: 'My Movie Poster',
    artist: princessArtist,
    category: 'Identity and relationships',
    medium: 'Movie poster',
    pageImages: [
      princessAsset('ARTWORK 3.png'),
      princessAsset('ARTWORK 3 next page.png'),
    ],
    description: `This concept shows how Princess's family, friends, younger self, relationships, and student journey contribute to how she understands herself. It emphasizes that identity continues to form through interactions with others. The main portrait represents her present identity; a childhood photo recalls early experiences; family represents the people who first influenced her values and behavior; friends show how social relationships shape her; and her student journey represents personal growth through education. Meaningful relationships also influence her emotions, perspectives, and growth.`,
  }),
  princessThankYou,
]

const casimiroFolder = ['images', 'artworks', 'CASIMIRO, NICOLE ANNE']
  .map((segment) => encodeURIComponent(segment).replace(/%2C/gi, ','))
  .join('/')

const casimiroAsset = (filename) => `/${casimiroFolder}/${encodeURIComponent(filename).replace(/%2C/gi, ',')}`
const casimiroArtist = 'NICOLE ANNE CASIMIRO'
const casimiroThumbnail = casimiroAsset('Thumbnail.jpg')

const casimiroArtistProfile = {
  id: 'student-11-casimiro-profile',
  title: 'Meet the artist',
  artist: casimiroArtist,
  year: '2026',
  category: 'Artist profile',
  medium: 'Photography · Video · Visual storytelling',
  mediaType: 'artist-profile',
  isArtistProfile: true,
  description: `Nicole finds inspiration in the little things in life and expresses herself through creativity, experiences, and the things she loves to do. Every artwork, photograph, and project represents a part of who she is, including her interests, dreams, passions, and memories. She believes life is a continuous journey of learning, growing, and discovering herself. She enjoys exploring new things, trying different experiences, and creating memories with the people who make her life more meaningful. Whether she is playing badminton, spending time with friends, or expressing her thoughts through creative projects, each experience lets her show a different side of herself. She may not have everything figured out yet, and sometimes feels uncertain about what lies ahead, but believes every step, challenge, and experience helps shape the person she is becoming. This collection reflects her personality, passions, creativity, and journey. Through these pieces, she hopes to share the stories, emotions, and memories behind what she creates.`,
}

const casimiroCover = {
  id: 'student-11-casimiro-cover',
  title: 'Nicole Anne Casimiro',
  artist: casimiroArtist,
  year: '2026',
  category: 'Collection cover',
  medium: 'Student exhibition',
  mediaType: 'image',
  image: casimiroThumbnail,
  thumbnail: casimiroThumbnail,
  isCollectionCover: true,
}

const casimiroThankYou = createStudentThankYou(11, casimiroArtist)

const casimiroWorks = [
  casimiroCover,
  ...fullFrameArtworkPages({
    id: 'student-11-casimiro-01',
    title: 'Until I Find My Way',
    artist: casimiroArtist,
    category: 'Identity and self-discovery',
    medium: 'Student artwork',
    image: casimiroAsset('Art 1- Until I Find my Way.png'),
    description: `Until I Find My Way is a story about self-discovery, dreams, and finding one's identity. It portrays the journey of someone who is still figuring out who she is and who she wants to become. Through different experiences, challenges, and the people she meets along the way, she slowly learns that finding herself does not happen overnight. Sometimes it is okay to feel lost because every step is part of becoming the person she hopes to be.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-11-casimiro-02',
    title: 'A Game Called Happiness',
    artist: casimiroArtist,
    category: 'Badminton and joy',
    medium: 'Student artwork',
    image: casimiroAsset('Art 2- A Game Called Happiness_.jpg'),
    description: `Badminton is more than a hobby; it is one of the things that brings Nicole joy and happiness. Every swing, rally, and point gives her excitement and a chance to enjoy the moment. It helps her release stress, stay active, and create wonderful memories. For her, it is not just about winning the game, but about finding happiness in every moment she spends on the court.`,
  }),
  ...fullFrameVideoPages({
    id: 'student-11-casimiro-03',
    title: 'The Paradoxical Commandments by Dr. Kent M. Keith',
    artist: casimiroArtist,
    category: 'Kindness and integrity',
    medium: 'Video · MP4',
    mediaUrl: casimiroAsset('Art 3- The Paradoxical Commandments_.mp4'),
    description: `The Paradoxical Commandments remind us to continue doing good even when the world does not always appreciate or understand our actions. Through the video, the students share the importance of kindness, honesty, and staying true to their values despite challenges and criticism. It teaches that doing what is right is still meaningful, even when things do not go as expected.`,
  }),
  ...fullFrameVideoPages({
    id: 'student-11-casimiro-04',
    title: 'The Golden Days',
    artist: casimiroArtist,
    category: 'Friendship and memories',
    medium: 'Video · MOV',
    mediaUrl: casimiroAsset('ART 4- The Golden Days.mp4'),
    description: `The Golden Days captures the happiness of friendship and the unforgettable moments shared together. From random adventures and endless laughter to simple everyday experiences, these memories show how special life becomes when spent with the right people. They are moments that may never come back, but will always be carried in the heart.`,
  }),
  casimiroThankYou,
]

const delRosarioFolder = ['images', 'artworks', 'DEL ROSARIO, CHARLS ANGELO']
  .map((segment) => encodeURIComponent(segment).replace(/%2C/gi, ','))
  .join('/')

const delRosarioAsset = (filename) => `/${delRosarioFolder}/${encodeURIComponent(filename).replace(/%2C/gi, ',')}`
const delRosarioArtist = 'CHARLS ANGELO DEL ROSARIO'
const delRosarioThumbnail = delRosarioAsset('thumbnail .jpeg')

const delRosarioArtistProfile = {
  id: 'student-12-del-rosario-profile',
  title: 'Meet the artist',
  artist: delRosarioArtist,
  year: '2026',
  category: 'Artist profile',
  medium: 'Photography · Video · Visual storytelling',
  mediaType: 'artist-profile',
  isArtistProfile: true,
  description: `Charls is a creative individual who finds comfort and meaning in expressing himself through art. When sharing his personal thoughts and feelings through words is difficult, he chooses photography, videos, and visual storytelling. He enjoys capturing moments, exploring creative ideas, and turning simple experiences into meaningful stories. Through his works, he shares parts of himself, his thoughts, and the things he sees in life. He believes art can express feelings that are sometimes difficult to put into words. Each creation becomes a way to tell a story and share his perspective with others. Charls hopes his works will reach and inspire people, creating something others can relate to, learn from, or find comfort in. For him, art is more than creativity; it is a way to express who he is and make his voice heard.`,
}

const delRosarioCover = {
  id: 'student-12-del-rosario-cover',
  title: 'Charls Angelo Del Rosario',
  artist: delRosarioArtist,
  year: '2026',
  category: 'Collection cover',
  medium: 'Student exhibition',
  mediaType: 'image',
  image: delRosarioThumbnail,
  thumbnail: delRosarioThumbnail,
  isCollectionCover: true,
}

const delRosarioThankYou = createStudentThankYou(12, delRosarioArtist)

const delRosarioWorks = [
  delRosarioCover,
  ...fullFramePdfPages({
    id: 'student-12-del-rosario-01',
    title: 'SINDI',
    artist: delRosarioArtist,
    category: 'Coming-of-age and family',
    medium: 'Movie poster',
    pageImages: [
      delRosarioAsset('Artwork 1- Movie poster “SINDI”.jpg'),
      delRosarioAsset('Artwork 1- Movie poster “SINDI” next page.jpg'),
    ],
    image: delRosarioAsset('Artwork 1- Movie poster “SINDI”.jpg'),
    description: `SINDI is a nostalgic coming-of-age film inspired by the childhood experiences of a young boy growing up in a family where his parents were not always present. While his mother was occupied with work and his father was absent from his childhood, he was raised by his grandmother. During frequent power interruptions, a candle became his only source of light. What initially frightened him eventually became a familiar companion during lonely nights. Through its light, he imagined different possibilities and found temporary comfort in his surroundings. The film applies Herbert Blumer's (1969) Symbolic Interactionism, which explains how people develop meanings through experiences and interactions. The candle represents more than physical illumination; it symbolizes the comfort and companionship the protagonist longed for during childhood. Darkness represents the loneliness and emotional absence he experienced. As he matures, his interpretation of these symbols changes, allowing him to understand that his childhood fear was connected not only to darkness but also to the absence of the people he wished to have beside him. The poster uses deep shadows to represent loneliness and uncertainty, while warm candlelight symbolizes comfort, imagination, and hope. The protagonist's gaze toward the candle emphasizes his emotional connection to this small source of light. The contrast between darkness and illumination communicates the difference between physical surroundings and personal experiences. Ultimately, SINDI portrays how childhood experiences shape an individual's understanding of love, family, and belonging.`,
  }),
  ...fullFrameVideoPages({
    id: 'student-12-del-rosario-02',
    title: 'An Harong kan Kahapon',
    artist: delRosarioArtist,
    category: 'Family, memory, and loss',
    medium: 'Short film · MP4',
    mediaUrl: delRosarioAsset('Artwork 2- An Harong kan kahapon short film.mp4'),
    description: `An Harong kan Kahapon is a short film about a mother who returns with her child to her old, abandoned home, where she spent her childhood with her own mother. As they explore, familiar belongings bring back memories. When her child finds an old comb and asks who it belongs to, she recognizes it as hers and remembers her own mother combing her hair. They later discover a letter revealing the sacrifices her mother endured while raising her. The letter also brings back memories of times when she talked back without understanding what her mother was going through. As the memories unfold, she realizes the love, patience, and sacrifices she once failed to appreciate. The abandoned house becomes a reminder of moments shared with someone she can no longer be with. The film reminds us to appreciate our parents' love and understand their struggles, because some things may only be understood after it is too late.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-12-del-rosario-03',
    title: 'Chasing the Wave',
    artist: delRosarioArtist,
    category: 'Swimming and perseverance',
    medium: 'Poster design',
    image: delRosarioAsset('Artwork 3- POSTER DESIGN “Chasing the wave”.png'),
    description: `This poster represents Charls's imagination of being a swimmer promoting a solo swimming exhibition. The swimmer in the water shows determination, passion, and the courage to keep moving forward. A dark background and bright details create contrast, while water splashes suggest movement. Through this artwork, he expresses that every swimmer has a goal to reach, and every stroke brings them closer to it.`,
  }),
  delRosarioThankYou,
]

const mangampoFolder = ['images', 'artworks', 'MANGAMPO, ELIZA A']
  .map((segment) => encodeURIComponent(segment).replace(/%2C/gi, ','))
  .join('/')

const mangampoAsset = (filename) => `/${mangampoFolder}/${encodeURIComponent(filename).replace(/%2C/gi, ',')}`
const mangampoArtist = 'ELIZA A. MANGAMPO'
const mangampoThumbnail = mangampoAsset('thumbnail.jpg')

const mangampoArtistProfile = {
  id: 'student-13-mangampo-profile',
  title: 'Meet the artist',
  artist: mangampoArtist,
  year: '2026',
  category: 'Artist profile',
  medium: 'Visual art · Craft · Performance',
  mediaType: 'artist-profile',
  isArtistProfile: true,
  description: `Eliza Mangampo, known as Eli, is a student artist who believes that every creation has its own beauty and story. Through imagination and artistic exploration, she transforms simple ideas and materials into meaningful expressions of creativity. For Eli, being ELI-gant goes beyond elegance; it is about creating with purpose, expressing individuality, and finding beauty in the unexpected. Sa bawat likha, may kuwentong sariling atin, dahil ang tunay na sining ay hindi lamang nakikita, kundi nararamdaman at nauunawaan. Every creation is a reflection of the artist within.`,
}

const mangampoCover = {
  id: 'student-13-mangampo-cover',
  title: 'Eliza A. Mangampo',
  artist: mangampoArtist,
  year: '2026',
  category: 'Collection cover',
  medium: 'Student exhibition',
  mediaType: 'image',
  image: mangampoThumbnail,
  thumbnail: mangampoThumbnail,
  isCollectionCover: true,
}

const mangampoThankYou = createStudentThankYou(13, mangampoArtist)

const mangampoWorks = [
  mangampoCover,
  ...fullFramePdfPages({
    id: 'student-13-mangampo-01',
    title: 'Beyond Their Perception',
    artist: mangampoArtist,
    category: 'Identity and self-discovery',
    medium: 'Autobiographical movie poster',
    pageImages: [
      mangampoAsset('ARTWORK NO.1 (Movie Poster).jpg'),
      mangampoAsset('ARTWORK NO.1 (Movie Poster) next page.jpg'),
    ],
    image: mangampoAsset('ARTWORK NO.1 (Movie Poster).jpg'),
    description: `This poster tells a story about identity, self-discovery, and the person behind people's perceptions. The contrast of black and red represents the different sides of Eliza: the parts she openly shows and the parts that remain unseen. It reflects the idea that what people see is only a small part of who she is. Beyond every impression is a personal story shaped by experiences, emotions, and growth.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-13-mangampo-02',
    title: 'Paper-Mache Manunggul Jar',
    artist: mangampoArtist,
    category: 'Philippine history and heritage',
    medium: 'Recycled paper, glue, paint, and wire',
    image: mangampoAsset('ARTWORK NO. 2 (Paper- mache Art).jpeg'),
    description: `This handcrafted Manunggul Jar replica was created during Eliza's senior high school years as part of an art project. Made from recycled paper, glue, paint, and wire, it showcases the effort to recreate a significant symbol of Philippine history. More than a craft, it reflects creativity, teamwork, and appreciation for the country's rich cultural heritage.`,
  }),
  ...fullFrameArtworkPages({
    id: 'student-13-mangampo-03',
    title: 'Mayon Volcano',
    artist: mangampoArtist,
    category: 'Bicol identity and recycled materials',
    medium: 'Recycled newspapers, magazines, wire, paint, and glue',
    image: mangampoAsset('ARTWORK NO.3 (Paper-mache Art).jpeg'),
    description: `This handcrafted model of Mayon Volcano was made with recycled newspapers, magazines, wire, paint, and glue, using plywood as its base. It was created as the school's official entry for a Division-level competition and gave the students an opportunity to showcase their creativity and represent their school. The work reflects their hard work and teamwork in transforming discarded materials into an artwork celebrating the natural beauty and identity of the Bicol Region.`,
  }),
  ...fullFrameVideoPages({
    id: 'student-13-mangampo-04',
    title: 'SAYAWIT Contest Entry',
    artist: mangampoArtist,
    category: 'Health awareness and advocacy',
    medium: 'Music, dance, and video · MP4',
    mediaUrl: mangampoAsset('ARTWORK NO.4 (Vid).mp4'),
    description: `Homapon High School presented this official entry to the SAYAWIT Contest organized by the Bicol Regional Hospital and Medical Center (BRHMC), combining music, dance, and video production to promote health awareness. Students worked together to write original song lyrics, create dance steps, and produce a video about maintaining a healthy lifestyle. The presentation highlighted proper nutrition, physical activity, personal hygiene, and environmental cleanliness. More than a performance, it gave students a platform to share their creativity and talents while communicating an important message about health and wellness. The songwriting, choreography, and video production reflect teamwork, dedication, and commitment to the advocacy. Homapon High School earned 7th Place in the contest. This achievement shows what students can accomplish when creativity, talent, and teamwork come together for a meaningful purpose, and how creative expression can help promote a healthy community.`,
  }),
  mangampoThankYou,
]

const addedStudentAsset = (folder, filename) => {
  const encodedFolder = ["images", "artworks", folder]
    .map((segment) => encodeURIComponent(segment).replace(/%2C/gi, ","))
    .join("/")
  return "/" + encodedFolder + "/" + encodeURIComponent(filename).replace(/%2C/gi, ",")
}

const addedStudentCover = (number, folder, artist, thumbnail, medium, bio) => ({
  id: "student-" + String(number).padStart(2, "0") + "-cover",
  title: artist,
  artist,
  year: "2026",
  category: "Collection cover",
  medium,
  mediaType: "image",
  image: addedStudentAsset(folder, thumbnail),
  thumbnail: addedStudentAsset(folder, thumbnail),
  isCollectionCover: true,
  coverBio: bio,
})

const addedStudentThanks = (number, artist) => createStudentThankYou(number, artist)
const addedStudentImage = (number, slug, title, artist, folder, filename, category, medium, description, year) =>
  fullFrameArtworkPages({
    id: "student-" + String(number).padStart(2, "0") + "-" + slug,
    title,
    artist,
    year: year ?? "2026",
    category,
    medium,
    image: addedStudentAsset(folder, filename),
    description,
  })
const addedStudentVideo = (number, slug, title, artist, folder, filename, category, medium, description, year) =>
  fullFrameVideoPages({
    id: "student-" + String(number).padStart(2, "0") + "-" + slug,
    title,
    artist,
    year: year ?? "2026",
    category,
    medium,
    mediaUrl: addedStudentAsset(folder, filename),
    description,
  })
const addedStudentPdfArtwork = (number, slug, title, artist, folder, pageFiles, category, medium, description) =>
  fullFramePdfPages({
    id: "student-" + String(number).padStart(2, "0") + "-" + slug,
    title,
    artist,
    category,
    medium,
    pageImages: pageFiles.map((filename) => addedStudentAsset(folder, filename)),
    description,
  })

const atunFolder = "ATUN, JAYCEL M"
const atunArtist = "JAYCEL M. ATUN"
const atunBio = `Jaycel Atun is an emerging poet and creative writer whose works explore the complexities of human emotions and the untold stories hidden within everyday experiences. Through her writing, she gives life to unspoken thoughts, forgotten memories, unfulfilled dreams, and feelings that are often difficult to put into words. Her literary works explore themes of love, longing, grief, identity, self-discovery, and the realities of life. She draws inspiration from ordinary moments and personal experiences, using metaphors, symbolic imagery, and meaningful expressions to add depth to her work. Through her writing, she encourages readers to look beyond the surface and discover the deeper meaning behind each piece.

For Jaycel, poetry is a way to explore life and human emotions. She finds inspiration in simple moments that often carry deeper meanings, transforming them into literary pieces through creative language and symbolism. She believes poetry allows people to understand different perspectives and express feelings that are difficult to put into words. Through her work, she hopes to give meaning to untold stories and unspoken emotions, leaving readers with something to reflect on.

“MY PEN SPEAKS WHERE MY VOICE FALLS SILENT.”`
const atunWorks = [
  addedStudentCover(14, atunFolder, atunArtist, "Thumbnail.jpg", "Poetry · Spoken word · Film", atunBio),
  ...addedStudentVideo(14, "harana", "Harana", atunArtist, atunFolder, "Art 1 - HARANA.mp4", "Love and expression", "Filipino poetry · Video", `Isang makabagbag-damdaming pagpapahayag ng pagsinta na naglalarawan sa kapangyarihan ng mga salita bilang daluyan ng tunay at wagas na pag-ibig. Inilalahad ng tula na hindi nangangailangan ng himig, instrumento, o tinig ang pag-ibig upang maiparating ang lalim ng nararamdaman. Sa halip, ginagawa nitong sariling himig ang bawat salitang isinulat at bawat taludtod na inialay sa minamahal. Ipinakikita nito ang isang taong, sa kabila ng kawalan ng kakayahang umawit o tumugtog ng gitara, ay handang ialay ang natatanging paraang mayroon siya: ang pagsusulat. Higit pa sa simpleng pag-aalay ng mga salita, ipinakikita ng akda na ang pagmamahal ay hindi nasusukat sa husay ng pag-awit o ganda ng tinig, kundi sa katapatan at sinseridad na nakapaloob sa bawat pagpapahayag. Sa huli, ipinahihiwatig ng tula na hindi kailangang marinig ang pinakamatamis na harana upang maramdaman, sapagkat may mga awiting hindi tinig ang ginagamit upang ipahayag ang pagsinta, kundi pusong buong katapatang nagmamahal.

“Minsan, ang pinakamatamis na himig ay nagmumula sa mga salitang tanging puso ang nakauunawa.”`),
  ...addedStudentPdfArtwork(14, "wish-meant-for-you", "A Wish Meant for You", atunArtist, atunFolder, ["Art 2 - A WISH MEANT FOR YOU.page-01.png"], "Grief and remembrance", "Poem artwork", `A heartfelt, true-to-life portrayal of grief, remembrance, and the enduring bond between a child and a father who is no longer physically present. Rooted in personal experience, the poem captures the bittersweet reality of celebrating another birthday while carrying the pain of losing a father who was once part of life’s most meaningful moments. Through birthday wishes, cherished memories, and moments that can only be imagined, the piece reveals the emotional weight of growing older without the person one once hoped would witness every milestone. Beyond mourning a loved one’s absence, it conveys how love remains deeply rooted in the heart, even when time and distance make togetherness impossible. The poem serves as a personal tribute to a father, expressing that although some wishes can no longer come true, the love and memories shared with him will remain part of every birthday and every chapter of life.

“Another candle may fade away, but my love for you will forever stay.”`),
  ...addedStudentPdfArtwork(14, "letter-never-sent", "A Letter Never Sent", atunArtist, atunFolder, ["Art 3 - A LETTER NEVER SENT.page-01.png"], "Unspoken emotions", "Poem artwork", `A deeply introspective portrayal of unexpressed emotions, unresolved thoughts, and the personal struggles that come with keeping feelings unspoken. The poem explores the conflict between the desire to be understood and the fear of confronting truths that may bring uncertainty, regret, or emotional vulnerability. It reflects how certain memories, unanswered questions, and unspoken sentiments can remain within a person long after the moments that gave rise to them have passed. Beyond the longing to communicate what was once unsaid, the piece presents self-expression as a means of confronting inner struggles and making sense of emotions that are difficult to understand. It also reveals that not every expression needs to reach its intended recipient to hold meaning; sometimes acknowledging one’s own feelings is already a step toward acceptance. Ultimately, it conveys that some words are never meant to be heard by another person, but are written to give voice to the parts of ourselves that have remained silent for far too long.

“I sealed the words within these pages, only to discover they were key to my own silence.”`),
  ...addedStudentVideo(14, "pareho", "Pareho", atunArtist, atunFolder, "Art 4 - PAREHO.mp4", "Mutual feelings and courage", "Filipino poetry · Video", `Isang masining na pagsasalamin sa ugnayang umiiral sa pagitan ng dalawang taong kapwa may damdamin ngunit walang lakas ng loob na bigyang-katiyakan ito. Makikita rito ang masalimuot na ugnayan ng pag-asa, pangamba, at pananabik, kung saan ang damdaming maaaring maging simula ng isang makabuluhang relasyon ay nananatiling nakakulong sa posibilidad. Sa likod ng pagkakapareho ng kanilang nararamdaman ay ang magkatulad na takot na mawala ang mayroon sila sa sandaling piliin nilang maging tapat sa isa’t isa. Ipinakikita nito na maaaring magtagpo ang dalawang puso sa iisang damdamin, ngunit mananatiling walang katiyakan ang kanilang ugnayan dahil sa magkaparehong pag-aalinlangan. Higit pa rito, inilalahad ng tula ang tahimik na bigat ng mga salitang hindi nasambit, mga pagkakataong hindi sinubukan, at mga damdaming nananatiling umaasa sa hakbang na walang sinumang makapagsimulang gawin. Sa kabila ng lahat, ipinapaalala ng akda na hindi nangangailangan ng panibagong patunay ang damdamin, ngunit kailangan nito ng tapang upang maipahayag, harapin, at mabigyan ng pagkakataong matupad.

“Minsan, ang pinakamahirap aminin sa isang kaibigan ay ang damdaming higit pa sa pagkakaibigan.”`),
  ...addedStudentPdfArtwork(14, "growing-up-without-you", "Growing Up Without You", atunArtist, atunFolder, ["Art 5 - GROWING UP WITHOUT YOU.page-01.png"], "Family and loss", "Poem artwork", `A sincere expression of the struggles and emotions of a child learning to live without a father’s presence. The poem portrays the difficulty of hiding sadness, facing personal battles, and dealing with moments when everything feels overwhelming. It reflects the desire to have someone to turn to—someone who could listen to every worry, understand every struggle, and offer comfort during difficult times. It also reveals the longing to return to childhood, when being close to a father felt like having a safe place in an uncertain world. As the speaker grows older, the absence becomes a reminder of the moments they can no longer share, the stories left untold, and the guidance they continue to wish for. Despite feeling lost and exhausted, the speaker still chooses to keep going. More than an expression of grief, the poem captures the painful reality of growing up with memories of a father and wishing he could have been there to witness every stage of life.

“Growing older was never the difficult part; it was learning to face the world without you.”`),
  ...addedStudentPdfArtwork(14, "resibo", "Resibo", atunArtist, atunFolder, ["Art 6 - RESIBO.page-01.png"], "Boundaries and self-worth", "Filipino poetry", `Isang pagsasalamin sa pag-ibig na unti-unting nagiging tila transaksiyong sinusukat sa pamamagitan ng mga sakripisyo, pagtitiis, at mga bagay na kusang ipinagkakaloob. Ang RESIBO ay konsepto ng emosyonal na pamumuhunan sa isang relasyon—talaan ng mga pagkakataong nagbigay ang isang tao nang higit sa kaniyang makakaya, umaasang magkakaroon ng katumbas na halaga ang lahat ng iyon. Inilalahad nito ang mapait na katotohanang sa paghahangad na mahalin at pahalagahan ng iba, maaaring makalimutan ng isang tao ang kaniyang sarili. Ipinakikita nito ang kahalagahan ng pagtatakda ng hangganan, pagtanggap sa mga bagay na hindi magbabago, at pagkilala na hindi dapat isantabi ang pagmamahal sa sarili kapalit ng pagmamahal ng iba. Ang tulang RESIBO ay hindi patunay na kailangang bayaran ang utang, kundi paalala ng aral na natutuhan: hindi kailangang ubusin ang sarili upang patunayang marunong kang magmahal.

“Hindi lahat ng ibinigay ay kailangang suklian; may mga aral na sapat nang pagdaanan.”`),
  ...addedStudentPdfArtwork(14, "tahanang-hindi-naging-akin", "Ang Tahanang Hindi Naging Akin", atunArtist, atunFolder, ["Art 7 - ANG TAHANANG HINDI NAGING AKIN.page-01.png"], "Love and letting go", "Filipino poetry", `Isang tula tungkol sa pag-ibig na minsang nagbigay ng pakiramdam na magkakaroon ng tahanan, ngunit nauwi lamang sa pansamantalang pananatili. Sumasalamin ito sa mga pangakong hindi natupad, mga pangarap na hindi naisakatuparan, at mga alaalang naiwan sa lugar na minsang itinuring na pahingahan. Inilalarawan nito ang sakit ng pagtanggap na hindi lahat ng taong nagparamdam sa atin na tayo’y tahanan ay mananatili. May mga taong dumarating upang buksan ang ating mga pintuan, ngunit hindi upang samahan tayo hanggang sa huli.

“May mga pintuang binubuksan lamang upang ipaalala na hindi lahat ng papasukan ay may hantungan.”`),
  ...addedStudentVideo(14, "saksi-ang-silid", "Saksi ang Silid", atunArtist, atunFolder, "Art 8 - SAKSI ANG SILID.mp4", "Memory and reflection", "Spoken word · Video", `Isang masining na paglalarawan sa silid bilang kanlungan ng taong pilit na itinatago ang tunay na sarili sa likod ng katahimikan at mga maskarang isinusuot sa harap ng mundo. Inilalarawan ng tula ang apat na sulok ng kuwarto bilang tahimik na saksi sa mga luhang hindi maipakita, mga sigaw na hindi marinig, at mga kaisipang mahirap bigyang-kahulugan. Ipinakikita nito ang pagkakaiba ng katauhang ipinakikita sa iba at ng tunay na damdaming lumilitaw lamang kapag nag-iisa. Inilalantad ng akda ang nakapapagod na katotohanan ng paulit-ulit na pagtatago ng sariling kahinaan upang mapanatili ang anyong matatag sa paningin ng iba. Ang silid ay hindi lamang pahingahan ng katawan, kundi kanlungan din ng pusong nangangailangan ng kalayaang maging totoo sa sarili, kahit sa likod lamang ng nakasarang pinto.

“Minsan, ang pinakatahimik na lugar ang may pinakamaingay na kuwento.”`),
  addedStudentThanks(14, atunArtist),
]

const litanaFolder = "LITANA, JANNA REIN M"
const litanaArtist = "JANNA REIN M. LITANA"
const litanaBio = "Janna is an aspiring artist who finds joy in expressing her creativity through designing, digital art, drawing, poster-making, and filming. She enjoys turning simple ideas into meaningful visuals and bringing her imagination to life through different forms of art. For her, art is not just about creating something beautiful but also about expressing thoughts, emotions, and stories. She continues to explore her creativity, improve her skills, and discover new ways to express herself as an artist. As an artist, she sees creativity as a way to share ideas, experiment with styles and techniques, and turn imagination into something meaningful."
const litanaWorks = [
  addedStudentCover(15, litanaFolder, litanaArtist, "Thumbnail.jpg", "Design · Digital art · Film", litanaBio),
  ...addedStudentImage(15, "layers-of-me", "Layers of Me", litanaArtist, litanaFolder, "Artwork 1_ Movie Poster_ Layers Of Me_.jpg", "Identity and personal growth", "Movie poster", "Layers of Me represents Janna's identity, personal growth, and the different sides of herself. Inspired by Altman and Taylor, its overlapping layers suggest that people reveal themselves gradually. Dusty rose and burgundy distinguish what she shares openly from what she keeps private, while her photograph makes the poster a personal story about looking beneath the surface."),
  ...addedStudentImage(15, "upuan-poster", "UPUAN", litanaArtist, litanaFolder, "Artwork 2_ Movie Poster_ UPUAN BY GLOC 9.jpg", "Inequality and unheard voices", "Movie poster · Film adaptation of a song by Gloc-9", "Created for a film adaptation of “UPUAN” by Gloc-9, this poster reflects on how power and decisions shape people's lives. The characters gathered around the central figure show how each person contributes to the story. A dark red background carries the film's serious, dramatic emotions and Janna's interpretation of the song's social message."),
  ...addedStudentVideo(15, "upuan-film", "UPUAN: Song to Film Adaptation", litanaArtist, litanaFolder, "Artwork 3_ Song to Film Adaptation 2025 _ UPUAN by GLOC 9_.mp4", "Inequality and unheard voices", "Song-to-film adaptation · Video", "This film adaptation brings Janna's interpretation of “UPUAN” by Gloc-9 to the screen. It considers social inequality and the contrast between people who make decisions and those who struggle to be heard, inviting viewers to reflect on why the song's message remains relevant.", "2025"),
  ...addedStudentImage(15, "voice-reacher", "Voice Reacher", litanaArtist, litanaFolder, "Artwork 4_ Voice Reacher Drawing Poster.jpg", "Voice and aspiration", "Drawing poster", "Voice Reacher represents Janna's passion for broadcasting and her dream of reaching people through her voice. The girl with a microphone symbolizes her wish to express ideas, share stories, and connect with others. Colorful decorations, musical notes, and stars convey creativity, confidence, and the excitement of performing."),
  ...addedStudentImage(15, "cake-designing", "Cake Designing", litanaArtist, litanaFolder, "Artwork 5_ Cake deisgning_.jpg", "Playful food design", "Designed cake", "This cake design brings a tiny prehistoric world to life. Soft beige frosting and chocolate balls surround a mint-green baby dinosaur guarding a white egg. Fondant trees, ferns, candy flowers, wooden-style birthday plaques, and monstera leaves complete its cheerful storybook jungle."),
  addedStudentThanks(15, litanaArtist),
]

const llanetaFolder = "LLANETA, MIKKEE A"
const llanetaArtist = "MIKKEE A. LLANETA"
const llanetaBio = "Mikkee is an artist who finds excitement and joy in editing photographs and videos. Working on creative projects lets her explore her dreams and imagination. She makes film teasers, edits photographs, and experiments with visual ideas to express herself and connect with something deeper. She hopes to use visual storytelling to introduce people to the beauty of culture, traditions, and shared stories. For Mikkee, every frame tells a story, every edit brings an idea to life, and every creation brings her closer to the artist she dreams of becoming."
const llanetaWorks = [
  addedStudentCover(16, llanetaFolder, llanetaArtist, "Thumbnail.jpg", "Visual storytelling · Film", llanetaBio),
  ...addedStudentImage(16, "intelligence-2", "Intelligence 2.0", llanetaArtist, llanetaFolder, "ARTWORK NO. 1 INTELLIGENCE 2.0_.png", "Technology and human identity", "Movie poster", "Intelligence 2.0 asks whether something people create can ever replace the dreams that make them who they are. It reflects on technology and artificial intelligence alongside human identity, emotion, experience, creativity, and the value of a distinctly human imagination."),
  ...addedStudentVideo(16, "sana-sa-susunod", "Sana sa Susunod ay Pwede Na at Pwede Pa", llanetaArtist, llanetaFolder, "ARTWORK no. 2 SANA SA SUSUNOD AY PWEDE NA AT PWEDE PA.mp4", "Love and timing", "Music video", "This Filipino music video revisits a couple's happy memories and the painful realization that two people may meet at the wrong time. It reflects on accepting that not every love story ends as hoped, while holding room for what may still be possible."),
  ...addedStudentVideo(16, "regal-heritage", "The Regal Heritage", llanetaArtist, llanetaFolder, "ART WORK NO.3 THE REGAL HERITAGE MOVIE TEASER.mp4", "Family and hidden stories", "Movie teaser · Video", "This movie teaser introduces The Regal Heritage, a story about family, hidden secrets, and revelations. The teaser was written by Bb. Jhanine Dagta and directed by Mikkee A. Llaneta and John Michael Bumalay."),
  addedStudentThanks(16, llanetaArtist),
]

const sanchezFolder = "SANCHEZ, CLAIRE ANGELA"
const sanchezArtist = "CLAIRE ANGELA M. SANCHEZ"
const sanchezBio = "Claire turns to art when feelings are difficult to put into words. Her work traces a personal journey from hiding struggles and overthinking to finding peace, building confidence, and choosing her own path beyond other people's expectations."
const sanchezWorks = [
  addedStudentCover(17, sanchezFolder, sanchezArtist, "Thumbnail_.png", "Watercolor · Drawing · Digital art", sanchezBio),
  ...addedStudentImage(17, "blindfolded-emotions", "Blindfolded Emotions", sanchezArtist, sanchezFolder, "Artwork 1 - Blindfolded Emotions_.jpg", "Hidden worries", "Watercolor on paper", "This work represents times when Claire hides her worries and pain, choosing to appear calm even while struggling inside.", "2022"),
  ...addedStudentImage(17, "tangled-thoughts", "Tangled Thoughts", sanchezArtist, sanchezFolder, "Artwork 2 - Tangled Thoughts.jpg", "Anxiety and overthinking", "Ink and watercolor on paper", "Tangled Thoughts shows Claire's overthinking and the anxious, disordered thoughts she usually keeps hidden from other people.", "2022"),
  ...addedStudentImage(17, "peaceful-nightscape", "Peaceful Nightscape", sanchezArtist, sanchezFolder, "Artwork 3 - Peaceful Nightscape.jpg", "Peace and hope", "Watercolor on paper", "This nightscape expresses Claire's longing for peace and quiet. Its glowing stars and calm landscape offer a personal escape and a reminder that a place for rest and hope can still be found when life feels overwhelming.", "2024"),
  ...addedStudentImage(17, "finding-my-voice", "Finding My Voice", sanchezArtist, sanchezFolder, "Artwork 4 - Finding My Voice.jpg", "Confidence and expression", "Colored pen on paper", "This piece marks Claire's journey from being shy and afraid to express herself to gaining the confidence to shine. Musical notes and sparkling decorations represent her courage to share her voice with the world."),
  ...addedStudentImage(17, "off-script", "Off Script", sanchezArtist, sanchezFolder, "Artwork 5 - Off Script_.png", "Interpretation and choice", "Digital mixed media", "Inspired by Stuart Hall's Encoding and Decoding Theory, Off Script shows Claire receiving messages from family, society, and peers. Rather than following them blindly, she can interpret what they mean and choose her own path."),
  addedStudentThanks(17, sanchezArtist),
]

const estanolFolder = "ESTAÑOL, JELLICHRIS H"
const estanolArtist = "JELLICHRIS H. ESTAÑOL"
const estanolBio = "Jellichris H. Estañol is a broadcasting student and creative who expresses ideas through drawing, poster design, and spoken poetry. Her work focuses on everyday moments, identity, and meaningful stories shared with others."
const babaeIkawAngBida = [
  "Babae ka, ikaw ang bida!",
  "Babae ka, simula nang ikaw ay mamulat",
  "Sa kabuuan ng mundong nakaukit ang lahat",
  "Babae ka, simula hanggang sa paglipad,",
  "Patungo sa liwanag na dala ng iyong palad.",
  "Babae ka na ang puso'y nilimbag nang ganap,",
  "Sa salinlahi, ika'y imaheng bukod-tanging hanap.",
  "Babae ka patungo man sa iba't ibang hinaharap,",
  "Sa patuloy na hamon ng itinakdang paghihirap.",
  "",
  "Babae! BA – BA – E",
  "Limang letra, tatlong pantig, dalawang katinig, tatlong patinig,",
  "Ngunit ang kahulugan ay hindi ko mabilang sa aking isipan.",
  "Ano nga ba ang babae sa mundong ginagalawan?",
  "Babae ako.",
  "Oo, babae lang ako,",
  "Ngunit hindi ibig sabihin niyon",
  "Na kailangan kong ibigay lahat ng gusto mo.",
  "Babae ka lang — mga katagang idinidikta ng sangkatauhan.",
  "Pero ito ang sasabihin ko sa iyo:",
  "Hindi ka basta babae lang.",
  "",
  "Laging tatandaan na ang babae ay",
  "Tinaguriang “ilaw ng tahanan.”",
  "Hindi mabubuo ang pamilya kung walang tumatayong ina.",
  "Babae ako, hindi isang ibon na basta-basta mong huhulihin",
  "At sa hawla'y ikukulong.",
  "Babae ako, kaya ko rin ang kaya mo,",
  "Kaya't hindi dapat ako maliitin.",
  "Dahil may sarili akong paninindigan, kakayahan, at pangarap —",
  "Pangarap na hindi lang kasintaas o kasintayog ng alapaap,",
  "Kundi pangarap na kaya ko at gusto kong matupad.",
  "",
  "Ang babae ay iginagalang, hindi ginagapang.",
  "Ang babae ay inaalagaan, hindi sinasaktan.",
  "Ang babae ay nirerespeto, hindi minamaltrato.",
  "Ganyan ang babae: itinuturing na mahalaga,",
  "Minamahal nang buong puso, hindi minamahal nang sabay-sabay.",
  "Mga babaeng walang presyo ngunit may halaga.",
  "",
  "Sa mga kapwa ko kababaihan,",
  "Huwag nating hayaang manatili sa nakaraan",
  "Ang paniniwalang tayo lamang ay para sa loob ng tahanan.",
  "Lumabas tayo at ipakita hindi lamang ang angking kagandahan,",
  "Kundi pati ang ating kabutihan.",
  "Muli nating ipaglaban ang karapatan nating mga kababaihan.",
  "Hindi tayo “babae lang.”",
  "Laban, mga kababaihan!",
  "BABAE, IKAW ANG BIDA!",
  "",
  "Grade 10 – Wisdom · Performed for National Women's Month, March 30, 2023",
].join("\n")
const estanolWorks = [
  addedStudentCover(18, estanolFolder, estanolArtist, "Thumbnail.jpg", "Drawing · Poster design · Spoken poetry", estanolBio),
  ...addedStudentImage(18, "bicol-university", "Bicol University", estanolArtist, estanolFolder, "Artwork 1 - Bicol University.jpg", "Campus and place", "Landscape sketch", "A hand-drawn, colored campus scene with Bicol University's classic arched buildings, leafy trees, overhead wires, and a flagpole beneath cloudy skies."),
  ...addedStudentImage(18, "ultimate-cook-off", "The Ultimate Cook-Off", estanolArtist, estanolFolder, "Artwork 2 - Cooking Show.jpg", "Food and celebration", "Cooking show poster", "A hand-illustrated promotional poster featuring Chef Jellay, culinary event details, and lively kitchen and cooking elements."),
  ...addedStudentImage(18, "behind-the-mask", "Behind the Mask", estanolArtist, estanolFolder, "Artwork 3 - My Poster.jpg", "Identity and public image", "Poster · COMM12 project", "Inspired by Erving Goffman's dramaturgical theory and theater masks, this layered poster explores hidden emotions and the difference between public and private identity."),
  {
    id: "student-18-babae-ikaw-ang-bida",
    title: "Babae, Ikaw ang Bida!",
    artist: estanolArtist,
    year: "2023",
    category: "Women's strength, dignity, and rights",
    medium: "Spoken poetry · Grade 10 – Wisdom",
    mediaType: "poetry",
    isReadingArtwork: true,
    description: babaeIkawAngBida,
  },
  addedStudentThanks(18, estanolArtist),
]

const araoFolder = "ARAO, PRECIOUS LEIGH L"
const araoArtist = "PRECIOUS LEIGH L. ARAO"
const araoBio = "Leigh enjoys creating art and exploring different forms. Her works draw on her experiences, everyday life, things she wants to express, and lessons she has learned."
const araoWorks = [
  addedStudentCover(19, araoFolder, araoArtist, "thumbnail-converted.jpg", "Painting · Poster design · Photography", araoBio),
  ...addedStudentImage(19, "blooming-eyes", "Blooming Eyes", araoArtist, araoFolder, "Blooming Eyes.png", "Growth and perspective", "Illustration", "Flowers represent growth, beauty, and new beginnings, while the eye suggests awareness, curiosity, and seeing beyond what is immediately visible. Together, they show how our understanding of the world can reveal new beauty as we grow."),
  ...addedStudentImage(19, "poster-against-corruption", "Poster Against Corruption", araoArtist, araoFolder, "Poster against corruption.png", "Public service and accountability", "Satirical poster", "Using satire and humor, the poster raises questions about government attendance and accountability. Its reference to a reported Senate absentee and a sarcastic Top 1 medal asks public officials to be present, responsible, and faithful to the duties entrusted to them."),
  ...addedStudentImage(19, "chairs-of-dreams", "Chairs of Dreams", araoArtist, araoFolder, "Chairs of Dreams.jpg", "Student life and aspiration", "Photograph", "An ordinary classroom chair represents the place where students learn, imagine, and work toward their future. It reminds us that big dreams can begin in a simple seat at school."),
  ...addedStudentImage(19, "the-so-called-home", "The So Called Home", araoArtist, araoFolder, "Movie Poster “The so called home”.jpg", "Home and memory", "Movie poster", "This movie concept draws on childhood experiences and feelings connected with Masbate. Returning after moving to a different city brings back fond memories as well as difficult ones, so the place carries mixed emotions rather than simple comfort."),
  addedStudentThanks(19, araoArtist),
]

const austriaFolder = "AUSTRIA, ELLA MARIE M"
const austriaArtist = "ELLA MARIE M. AUSTRIA"
const austriaBio = "Ella Marie M. Austria describes herself as an overthinker who sometimes fears being judged and finds comfort in music, poetry, and imagination. Through Hiraya, she found space to express her thoughts and feelings through poetry, photography, and art. Her works are a glimpse of the many stories and creations still waiting to be explored. She hopes to keep creating, discovering, and expressing the parts of herself that words alone cannot capture. She believes being cringe is part of being free, and hopes never to limit her imagination or lose the courage to create and believe."
const austriaWorks = [
  addedStudentCover(20, austriaFolder, austriaArtist, "THUMBNAIL.jpg", "Poetry · Photography · Art", austriaBio),
  ...addedStudentImage(20, "my-tita", "My Tita", austriaArtist, austriaFolder, "ARTWORK-1_MY TITA.jpg", "Love and remembrance", "Coffee painting", "Dedicated to Ella's aunt, whom she remembers as strong and brave, this coffee painting holds memories they shared and the strength her aunt showed while facing breast cancer. It is a personal expression of love and remembrance."),
  ...addedStudentPdfArtwork(20, "haraya", "Haraya", austriaArtist, austriaFolder, ["HARAYA page 01.png"], "Imagination and reality", "Poetry", "Haraya explores the limitless worlds created by imagination, thoughts, dreams, and memories. These inner worlds can offer comfort and escape, while also making it difficult to face reality. The poem reflects on dreaming freely without losing oneself in the worlds one creates."),
  ...addedStudentImage(20, "alapaap", "Alapaap", austriaArtist, austriaFolder, "ARTWORK-3_ALAPAAP.jpg", "Imagination and possibility", "Artwork", "The clouds symbolize the limitless possibilities of imagination and the different worlds, stories, and dreams our minds can create. Looking up at the sky becomes a reminder that imagination has no boundaries."),
  ...addedStudentImage(20, "fantasy", "Fantasy", austriaArtist, austriaFolder, "ARTWORK-4_FANTASY.jpg", "Hope and dreams", "Artwork", "The rainbow represents hope, dreams, and the beauty that can follow difficult moments. It reminds us that even when our thoughts wander far, hope is waiting when we return to reality."),
  ...addedStudentImage(20, "realla", "rEaLLA: The Person They See and the Person I Am", austriaArtist, austriaFolder, "ARTWORK-5_MOVIE POSTER.png", "Identity and self-acceptance", "Autobiographical movie poster", "This autobiographical poster explores the sides of Ella that people may not see. It contrasts a quiet, serious public image with a playful and expressive self, reflecting on social performance, insecurity, and the journey toward accepting every part of oneself."),
  addedStudentThanks(20, austriaArtist),
]

const bronFolder = "BRON, DIVINE GRACE B"
const bronArtist = "DIVINE GRACE B. BRON"
const bronBio = `Divine is a performer who finds her home on stage. While the world outside can feel loud, heavy, and exhausting, the stage is where she finally breathes easy. It's the one place where the noise fades, the pressure loosens, and she doesn't have to shrink herself to fit in. On stage, she feels most real, most free, and most at peace.

For her, performing is not just talent, it's rest. It's not about being seen, it's about being understood. It's where she releases everything she can't say in everyday life, the emotions she hides, the thoughts she keeps quiet, the weight she carries silently. Through every movement, every note, and every expression, she turns what she feels inside into something people can finally see and feel. The stage has always been her comfort. When life feels overwhelming, performing brings her back to herself. When she feels lost, the lights guide her home. When words fail her, the stage speaks for her. In every light, every song, every story she tells, and every applause she receives, she doesn't get lost. That's where she finds herself, again and again.

Divine doesn't just perform to entertain. She performs to heal, to connect, and to remind others that it's okay to feel deeply. Because for her, the stage is not just where she performs. It's where she belongs.`
const bronWorks = [
  addedStudentCover(21, bronFolder, bronArtist, "Thumbnail.JPG", "Movie poster · Elements of art", bronBio),
  ...addedStudentImage(21, "wish-upon-darkness", "Wish Upon Darkness", bronArtist, bronFolder, "Artwork 1- Movie Poster.png", "Grief and growing up", "Movie poster", "On her birthday, a young woman sits alone with her memories of someone who should have been there. The poster reflects birthday sadness, grief, and growing up, as she makes a wish for what she has lost and learns how to keep going."),
  ...addedStudentImage(21, "vinechella", "Vinechella", bronArtist, bronFolder, "Artwork 2- Elements of Arts.jpg", "Performance and aspiration", "Elements of art", "This poster imagines the artist as a performer and reflects a childhood wish to perform before an audience. It encourages viewers to continue pursuing their passions and dreams."),
  addedStudentThanks(21, bronArtist),
]

const franceFolder = "FRANCE, MARY CRIS L"
const franceArtist = "MARY CRIS L. FRANCE"
const franceBio = "Mary Cris France is an aspiring artist who enjoys expressing her ideas and creativity through art. Her works are inspired by everyday experiences, personal thoughts, and the world around her. Through her artwork, The World I See, she shows how social media and other forms of media can affect the way people see themselves and the world. Her second artwork, inspired by BINI Maloi's art, shows her love for colorful drawings, creativity, and freedom of expression. Mary Cris believes that art does not have to be perfect to be beautiful and meaningful. For her, art is a way to express feelings, share ideas, and show that everyone has their own unique way of seeing the world."
const franceWorks = [
  addedStudentCover(22, franceFolder, franceArtist, "thumbnail-converted.jpg", "Digital art · Poster design", franceBio),
  ...addedStudentImage(22, "the-world-i-see", "The World I See", franceArtist, franceFolder, "art#1.png", "Media and perception", "Digital poster", "Inspired by George Gerbner's Cultivation Theory, this poster shows a young woman immersed in the digital world. It considers how constant exposure to social media and online content can gradually influence a person's perception of reality."),
  ...addedStudentImage(22, "identity-in-color", "Identity in Color", franceArtist, franceFolder, "art #2.jpg", "Identity and individuality", "Expressive illustration", "Inspired by BINI Maloi's vibrant, playful artistic style, this work uses overlapping colors, bold outlines, and spontaneous lines to express human identity, emotions, and individuality. Its imperfect strokes celebrate imagination, freedom of expression, and the idea that creativity does not need to follow traditional standards to communicate meaning."),
  addedStudentThanks(22, franceArtist),
]

const alyzaFolder = "ALYZA MALLO"
const alyzaArtist = "ALYZA MALLO"
const alyzaBio = "The artist aims to express the beauty of timeless storytelling through theatrical and vintage-inspired visuals. Antique clocks, flowers, and stage curtains create an atmosphere of nostalgia and the passage of time. Through this work, the artist hopes to remind the audience that love, memories, and meaningful stories can last beyond a lifetime."
const alyzaWorks = [
  addedStudentCover(23, alyzaFolder, alyzaArtist, "Media Theory Presents_20261122_133210_0000.png", "Musical poster · Vintage theatrical design", alyzaBio),
  ...addedStudentImage(23, "once-upon-an-eternity", "Once Upon an Eternity", alyzaArtist, alyzaFolder, "Media Theory Presents_20261122_133210_0000.png", "Timeless love, music, and memory", "Musical poster", "This musical poster reflects the timelessness of memories and music. A mysterious woman stands before an antique clock, while curtains and sunflower imagery create a vintage, melancholic atmosphere of longing and mystery."),
  addedStudentThanks(23, alyzaArtist),
]

const realubitFolder = "REALUBIT, SAMANTHA CLAIRE V"
const realubitArtist = "SAMANTHA CLAIRE V. REALUBIT"
const realubitBio = `Sam is a passionate creator who finds inspiration in the quiet beauty of everyday moments and genuine human connections. Her work spans heartfelt storytelling and the serene charm of nature, presenting scenes and narratives that feel authentic and deeply relatable. Whether crafting a film poster about enduring love or photographing a peaceful coastal afternoon, Sam approaches every piece with care and sincerity.

Through art, Sam seeks to tell stories that resonate with the heart. She believes the most powerful images reflect what is real: the slow, beautiful growth of a loving relationship, the calm of a quiet shoreline, and the small moments that make life meaningful. Her creative process is rooted in the idea that art does not need to be complicated to be impactful; it simply needs to come from a place of truth and feeling.

Sam hopes her work will gently remind others to pause and appreciate the beauty around them. She aims to create pieces that leave a lasting impression, encouraging viewers to cherish their own journeys and the people they hold dear. For Sam, creating art is more than a skill; it is a way to share stories that inspire, comfort, and connect us all.`
const realubitWorks = [
  addedStudentCover(24, realubitFolder, realubitArtist, "Thumbnail .png", "Photography · Movie poster", realubitBio),
  ...addedStudentImage(24, "quiet-shores-endless-blue", "Quiet Shores, Endless Blue", realubitArtist, realubitFolder, "Artwork 1.jpg", "A quiet shoreline", "Photography", "Quiet shores, endless blue. A small boat rests peacefully on the golden sand, waiting for the tide. Where the sea meets the sky, calm fills the air — a perfect moment frozen in time."),
  ...addedStudentImage(24, "all-my-tomorrows", "All My Tomorrows", realubitArtist, realubitFolder, "Artwork 2.png", "Love and commitment", "Movie poster", "A heartfelt story about love that grows over time — not in an instant, but built layer by layer through honesty, vulnerability, and choosing each other, again and again. A gentle reminder that true love is found in every tomorrow shared together."),
  addedStudentThanks(24, realubitArtist),
]

const narizFolder = "NARIZ, KATHLEEN GRACE B"
const narizArtist = "KATHLEEN GRACE B. NARIZ"
const narizBio = "Kath is a student who enjoys expressing her ideas and emotions through creativity. As a former Special Program in the Arts student, she has used music, photography, and visual design to express herself and share meaningful messages. She has a strong love for music and enjoys playing different musical instruments. For her, music is not only entertainment but also a way to express feelings, tell stories, and connect with others. She enjoys exploring her creative side and turning simple ideas into something meaningful."
const narizWorks = [
  addedStudentCover(25, narizFolder, narizArtist, "Thumbnail.png", "Movie poster · Original music video", narizBio),
  ...addedStudentImage(25, "a-wish-in-bloom", "A Wish In Bloom", narizArtist, narizFolder, "Art 1- A Wish In Bloom.jpg", "Dreams and personal growth", "Movie poster", "A Wish in Bloom is a movie poster about dreams, hopes, and personal growth. It features my debut pictorial photographs, with flowers representing hope, new beginnings, and the beauty of growing at our own pace. The overlapping photos represent the different versions of myself: who I was, who I am today, and who I want to become in the future. The tagline, ‘Some dreams take time before they become who we are,’ reminds us that reaching our dreams takes time and patience. The main message of this poster is that life is not a race. We do not need to rush or compare our progress with others because everyone has their own time to grow and succeed. Even if we are not yet where we want to be, we are still making progress and slowly becoming the person we once dreamed of being."),
  ...addedStudentVideo(25, "music-and-math", "Music & Math: An Original Music Video", narizArtist, narizFolder, "music-and-math.mp4", "Learning through music", "Original music video · MP4", "This original music video was created by me and my classmates when we were Grade 10 Special Program in the Arts students. It was part of a contest where we had to combine music and mathematics. Since we knew that many students struggled with Math, we decided to write our own song that could encourage and inspire them. We wanted to show that Math does not always have to be difficult or boring and that learning can also be fun. Through this project, we used our creativity and love for music to make a difficult subject more interesting. It also showed us that music is not only for entertainment but can also be used to share messages, encourage others, and make learning more enjoyable."),
  addedStudentThanks(25, narizArtist),
]

const palomaFolder = "PALOMA, RONAH GRACE M"
const palomaArtist = "RONAH GRACE M. PALOMA"
const palomaBio = "Ronah Grace Paloma is a 19-year-old student taking up Bachelor of Arts in Broadcasting and is now in her second year at Bicol University. From a young age, she has been drawn to the microphone. She finds joy in speaking and performing, such as hosting programs and events, where she can express herself confidently and connect with an audience. Her passion began during high school, when she joined the Radio Broadcasting Filipino Team and served as a campus journalist. These experiences shaped her love for storytelling, communication, and performing. She also loves writing poems, scripts, and stories that reflect her thoughts, emotions, and reality. Though circumstances led her to spend less time creating, her talent and passion remain. Through her works, she is rediscovering her voice as a writer, storyteller, and broadcaster."
const palomaWorks = [
  addedStudentCover(26, palomaFolder, palomaArtist, "THUMBNAIL.jpeg", "Poetry · Short story · Movie poster", palomaBio),
  ...addedStudentImage(26, "behind-the-smile", "Behind the Smile", palomaArtist, palomaFolder, "ART # 1_ BEHIND THE SMILE.png", "Hidden struggles and resilience", "Poem", "The poem follows a cheerful, smiling girl whose private life holds loneliness, household responsibilities, burnout, and academic pressure. Though others see her as happy and carefree, she continues to hold on to hope for comfort, strength, and a brighter tomorrow."),
  ...addedStudentImage(26, "the-unrequited-love", "The Unrequited Love", palomaArtist, palomaFolder, "ART #2_ THE UNREQUITED LOVE.png", "Heartbreak and self-forgiveness", "Short story", "This short story reflects on a relationship that brought happiness and hope but ended in unanswered questions. The young woman initially blames herself, then gradually learns that not every ending is her fault and that healing can begin without every answer. She rediscovers her worth and moves forward with hope for a love that is honest and returned."),
  ...addedStudentImage(26, "tangled-mind", "Tangled Mind", palomaArtist, palomaFolder, "ART #3_ TANGLED MIND.png", "Public image and private emotion", "Movie poster", "Inspired by Erving Goffman's Dramaturgical Theory, this poster follows a young woman who appears calm and put-together in public while privately carrying pressure, exhaustion, and unspoken pain. It reflects on the difficulty of maintaining a performance and the courage it takes to face one's true self."),
  addedStudentThanks(26, palomaArtist),
]

const ramiloFolder = "RAMILO, GIAN JOSHUA C"
const ramiloArtist = "GIAN JOSHUA C. RAMILO"
const ramiloBio = "Gian is a multifaceted artist who expresses perspectives and emotions through poetry. Seeing writing as a powerful medium for communication, Gian transforms experiences and observations into narratives about social issues and cultural identity, aiming to amplify unheard voices and inspire reflection and connection."
const ramiloWorks = [
  addedStudentCover(27, ramiloFolder, ramiloArtist, "Thumbnail.jpg", "Poetry · Drama", ramiloBio),
  ...addedStudentImage(27, "liwanag", "Liwanag", ramiloArtist, ramiloFolder, "Artwork 1_ LIWANAG.png", "Youth and hope", "Drama poster", "Liwanag reflects the lives of Filipino youth who keep fighting despite hardship. It encourages viewers to value the opportunities they have and rekindle hope."),
  ...addedStudentPdfArtwork(27, "pilipinas", "Pilipinas", ramiloArtist, ramiloFolder, ["PILIPINAS page 01.png"], "Politics and the environment", "Bikol poem", "Written in Bikol, this poem critiques political corruption, environmental exploitation, and broken election promises. It calls on voters to look beyond campaign rhetoric, choose leaders carefully, and protect the country's future."),
  addedStudentThanks(27, ramiloArtist),
]

const anicieteFolder = "ANICIETE, PAULYN ASHLY N"
const anicieteArtist = "PAULYN ASHLY N. ANICIETE"
const anicieteBio = "Paulyn is a visual artist and storyteller whose works explore music, personal reflection, and human choices. Her illustrations capture the warmth of live music and shared stories, while her poster concepts use photography and narrative design to reflect courage, growth, and self-direction. She creates to document emotion and invite reflection."
const anicieteWorks = [
  addedStudentCover(28, anicieteFolder, anicieteArtist, "Thumbnail.png", "Colored-pencil illustration · Poster design", anicieteBio),
  ...addedStudentImage(28, "paulyns-acoustic-night", "Paulyn's Acoustic Night", anicieteArtist, anicieteFolder, "Artwork 1.jpg", "Music and self-expression", "Illustration", "A girl is surrounded by a guitar, microphone, and musical notes in a celebration of music, creativity, and self-expression. Blue and yellow colors create a welcoming mood, while the dark background brings the central elements forward. The artwork presents music as a way to share emotion, talent, and personality and bring people together."),
  ...addedStudentImage(28, "the-story-i-choose-to-continue", "The Story I Choose to Continue", anicieteArtist, anicieteFolder, "Artwork 2.png", "Personal growth and choice", "Movie poster", "This poster reflects personal growth, courage, self-discovery, and the power to make one's own choices. A young woman in an open field looks toward the possibilities ahead; the natural surroundings and bright sky suggest freedom, hope, and a fresh start. Its message is that people can choose how to move forward and shape their story."),
  addedStudentThanks(28, anicieteArtist),
]

const gonzalesFolder = "GONZALES, MELANIE B"
const gonzalesArtist = "MELANIE B. GONZALES"
const gonzalesBio = "Melanie Gonzales is a BA Journalism student who finds art in drawing and makeup artistry. Drawing lets her express stories and emotions, while makeup helps others tell their stories with confidence. Both are ways for her to create, connect, and help people feel seen."
const gonzalesWorks = [
  addedStudentCover(29, gonzalesFolder, gonzalesArtist, "Artist.jpg", "Drawing · Makeup artistry", gonzalesBio),
  ...addedStudentImage(29, "sunset", "Sunset", gonzalesArtist, gonzalesFolder, "Artwork 1 Sunset.jpg", "Stillness and gratitude", "Photography", "There is something peaceful about watching the sun slowly sink into the sea. As the sky grows quiet and the colors soften, everything seems still. The moment is a reminder to breathe, pause, and be grateful for small moments like this."),
  ...addedStudentImage(29, "sandalan", "Sandalan", gonzalesArtist, gonzalesFolder, "Artwork 2 Written by me.png", "Friendship, loss, and letting go", "Bikol poem", "Sandalan is a Bikol poem about friendship, loss, and letting go. A vintage parchment design and a lantern at the side symbolize light in the dark and a memory that continues to glow after someone is gone."),
  ...addedStudentImage(29, "mental-health-poster", "Mental Health Poster", gonzalesArtist, gonzalesFolder, "Poster 3 Mental Health Poster_.png", "Care and healing", "Poster", "A reminder for anyone quietly carrying a lot: you do not have to go through it alone. Take your time, breathe, and be kind to yourself. Healing does not have to be rushed."),
  addedStudentThanks(29, gonzalesArtist),
]

const torresFolder = "TORRES, ANGELIE B"
const torresArtist = "ANGELIE B. TORRES"
const torresBio = "Angelie makes art about feelings, identity, and small details in life. She works with photos, body art, and design. Her pieces talk about being seen, growing, and finding beauty in simple things, and she hopes viewers feel calm and connected with each personal, quiet story."
const torresWorks = [
  addedStudentCover(30, torresFolder, torresArtist, "THUMBNAIL.png", "Photography · Body art · Design", torresBio),
  ...addedStudentImage(30, "can-you-see-me", "Can You See Me?", torresArtist, torresFolder, "ARTWORK 1 _ MOVIE POSTER.png", "Visibility and connection", "Black-and-white movie poster", "The black-and-white poster asks, “Can you see me?” and pairs the question with the line, “In every conversation, I find myself.” Images of people holding phones and faces in the background reflect the desire to be seen and heard in a world shaped by phones and social media."),
  ...addedStudentImage(30, "nails-design", "Nails Design", torresArtist, torresFolder, "ARTWORK 2 _ NAILS DESIGN.jpg", "Detail and decoration", "Nail art photography", "A close-up of hands with long dark-red nails decorated with white dots, flowers, and gold designs."),
  ...addedStudentImage(30, "first-tattoo", "First Tattoo", torresArtist, torresFolder, "ARTWORK 3 _ FIRST TATTOO.jpg", "New beginnings and self-expression", "Tattoo photography", "A photograph of small tattoos across the back and shoulder: delicate dragonflies, tiny stars, dots, and soft cursive words. The light, delicate design feels like a quiet personal memory and a symbol of a new start, growth, and freedom."),
  addedStudentThanks(30, torresArtist),
]

const llandelarFolder = "LLANDELAR, YHUAN MAE R"
const llandelarArtist = "YHUAN MAE R. LLANDELAR"
const llandelarBio = "Yhuan enjoys expressing ideas and creativity through different kinds of art. These works show different parts of their interests and experiences. Beyond the Pose explores how a person is more than appearance; making fuzzy-wire lilies offered a chance to turn simple materials into something beautiful; and the school magazine let Yhuan share ideas and contribute to the school. Together, the projects represent creativity, self-expression, and learning, with each new experience offering room to improve and try something new."
const llandelarWorks = [
  addedStudentCover(31, llandelarFolder, llandelarArtist, "thumbnail.jpg", "Movie poster · Handmade flowers · Magazine", llandelarBio),
  ...addedStudentImage(31, "beyond-the-pose", "Beyond the Pose", llandelarArtist, llandelarFolder, "Art 1 Beyond the Pose (Movie Poster).jpg", "Identity and self-expression", "Movie poster", "Beyond the Pose carries the message, “There is more to me than what you see.” Different images of the subject suggest that a person is more than physical appearance. The poster highlights self-expression, confidence, and looking beyond what is visible on the outside."),
  ...addedStudentImage(31, "fuzzy-wire-lilies", "Fuzzy Wire Lilies", llandelarArtist, llandelarFolder, "Art 2 (Fuzzy Wire Lilies).jpg", "Creativity and patience", "Handmade fuzzy-wire flowers", "This handmade bouquet of purple lilies is made from fuzzy wires. Each flower was shaped to form its petals and white center, turning simple materials into a flower arrangement through creativity and patience."),
  ...addedStudentImage(31, "school-magazine", "School Magazine", llandelarArtist, llandelarFolder, "Art 3 (School Magazine).jpg", "School life and community", "School magazine project", "Created as a school activity, this magazine includes photographs and writing about the First Friday Mass Experience, Mental Health Awareness, and Career Orientation. It shares school activities and useful information for students, and gave Yhuan a chance to contribute to an informative school publication."),
  addedStudentThanks(31, llandelarArtist),
]

const bagasalaFolder = "BAGASALA, JOHN DEXTER"
const bagasalaArtist = "JOHN DEXTER BAGASALA"
const bagasalaBio = "John Dexter enjoys turning ideas into creative expression, drawing inspiration from everyday experiences, personal observations, and people's stories. He is interested in writing, visual concepts, and media production, and sees creativity as a way to communicate thoughts and bring imagination to life. He values the process behind each project, from developing concepts to experimenting with visual presentations. He believes meaningful work can begin with curiosity, effort, and the courage to try. As he continues discovering his potential, he welcomes new perspectives, sees mistakes as part of the creative process, and hopes to create work that reflects his thoughts, personality, and message."
const bagasalaWorks = [
  addedStudentCover(32, bagasalaFolder, bagasalaArtist, "THUMBNAIL.jpg", "Visual concepts · Writing · Media production", bagasalaBio),
  ...addedStudentImage(32, "beyond-the-frame", "Beyond the Frame", bagasalaArtist, bagasalaFolder, "Artwork 1_ MOVIE POSTER.png", "Identity and self-discovery", "Autobiographical movie poster", "Beyond the Frame explores identity, expectations, and self-discovery through Erving Goffman's Dramaturgical Analysis. Three representations of the same person symbolize the different roles and expectations people experience in everyday life, and the difference between how someone presents themselves and who they are behind the scenes. It reminds us that every individual has a story beyond their public image."),
  ...addedStudentVideo(32, "harong-kan-kahapon", "Harong kan Kahapon", bagasalaArtist, bagasalaFolder, "harong-kan-kahapon.mp4", "Memory and reflection", "Original musical composition · MP4", "Harong kan Kahapon is an original musical composition about memories, emotions, and experiences connected to the past. Through music and lyrics, it reflects on moments that have shaped who we are and reminds us that meaningful memories remain with us as time moves forward."),
  ...addedStudentVideo(32, "yugto-ang-mananayaw", "Yugto: Ang Mananayaw (Trailer)", bagasalaArtist, bagasalaFolder, "Artwork 3_ DANCE CONCERT.mp4", "Dance and self-discovery", "Dance concert trailer · MP4", "Yugto: Ang Mananayaw highlights dance as a form of expression, storytelling, and self-discovery. Every movement carries emotion and meaning beyond what an audience sees. The trailer offers a glimpse of the passion, dedication, and experiences behind a performance, showing how dance can tell a story through movement."),
  addedStudentThanks(32, bagasalaArtist),
]

const villarazaFolder = "Villaraza John Christuff"
const villarazaArtist = "JOHN CHRISTUFF VILLARAZA"
const villarazaBio = "Cristuff is a Broadcasting student who enjoys expressing ideas, interests, and personal experiences through art. His works reflect his creativity, personal perspective, and the different things that inspire him."
const villarazaWorks = [
  addedStudentCover(33, villarazaFolder, villarazaArtist, "THUMBNAIL.png", "Digital poster · Photography · Drawing", villarazaBio),
  ...addedStudentImage(33, "unwritten", "Unwritten", villarazaArtist, villarazaFolder, "ARTWORK NO. 1_UNWRITTEN.png", "Choices and experience", "Digital artwork", "This artwork represents dreams, achievements, and personal experiences. It shows that every person has a unique story to write through their choices and experiences."),
  ...addedStudentImage(33, "my-passion", "My Passion", villarazaArtist, villarazaFolder, "ARTWORK NO. 2_MY PASSION_.jpg", "Gaming and teamwork", "Digital artwork", "This artwork represents my passion for Mobile Legends: Bang Bang. It shows my love for online gaming, strategy, teamwork, and the excitement of playing with others."),
  ...addedStudentImage(33, "ingkudan", "Ingkudan", villarazaArtist, villarazaFolder, "ARTWORK NO. 3_INGKUDAN.jpg", "Rest and reflection", "Photography", "This artwork portrays a person sitting alone in a quiet space. It represents a moment of rest, reflection, and appreciation of simple moments in life."),
  ...addedStudentImage(33, "my-perspective", "My Perspective", villarazaArtist, villarazaFolder, "ARTWORK NO. 4_MY PERSPECTIVE.jpg", "Everyday perspective", "Photography", "This artwork presents a chair from the artist's point of view. It shows how ordinary objects can become meaningful through personal observation and creativity."),
  addedStudentThanks(33, villarazaArtist),
]

const villarinaFolder = "VILLARIÑA, ESTRELLA NIZHANI V"
const villarinaArtist = "ESTRELLA NIZHANI V. VILLARIÑA"
const villarinaBio = "Shan is an artist whose creative practice centers predominantly on portraiture and capturing the human form. Drawn to the nuances of facial expressions, posture, and personality, Shan finds endless inspiration in drawing people, translating human emotion and character onto the sketchbook page."
const villarinaWorks = [
  addedStudentCover(34, villarinaFolder, villarinaArtist, "thumbnail.png", "Portraiture · Drawing · Painting", villarinaBio),
  ...addedStudentImage(34, "bicol-university", "Bicol University", villarinaArtist, villarinaFolder, "Artwork 1.jpg", "Campus life", "Graphite drawing", "A detailed architectural drawing depicting the historic Bicol University entrance gate framed by mature trees and a classic Philippine jeepney. Meticulous graphite shading and structural perspective capture the bustling, familiar energy of campus life."),
  ...addedStudentImage(34, "the-half-of-it", "The Half of It", villarinaArtist, villarinaFolder, "Artwork 2.jpg", "Identity and self-reflection", "Mixed-media poster", "This conceptual mixed-media poster explores fractured identity and self-reflection as a figure gazes into a split, stained-glass-style mirror. Layered color textures and bold typography convey the inner struggle of the unseen self."),
  ...addedStudentImage(34, "more-and-more", "More and More", villarinaArtist, villarinaFolder, "Artwork 3.jpg", "Joy and abundance", "Illustration", "A playful, sunlit garden illustration features climbing floral vines, fluttering bees, and blooming pastel petals. The hand-drawn cursive title nestled among whimsical nature details evokes a sense of joy and abundance."),
  ...addedStudentImage(34, "the-all-seeing", "The All-Seeing", villarinaArtist, villarinaFolder, "Artwork 4.jpg", "Dark fantasy", "Ink illustration", "A dramatic, multi-eyed creature emerges from a tangle of crimson thorns and a central rose. Intense black ink splatters and cellular tentacle patterns create a vivid, unsettling dark-fantasy composition."),
  ...addedStudentImage(34, "sunset-grove", "Sunset Grove", villarinaArtist, villarinaFolder, "Artwork 5.jpg", "Landscape and light", "Landscape painting", "A thick, sturdy tree anchors a rolling green hillside as a brilliant streak of golden-orange sunset light breaks across the landscape. Energetic directional brushstrokes give the lush foliage a tactile, painterly texture."),
  ...addedStudentImage(34, "portrait-of-minji", "Portrait of Minji", villarinaArtist, villarinaFolder, "Artwork 6.jpg", "Portraiture", "Graphite portrait", "An intimate graphite portrait captures a gentle, reflective three-quarter gaze with soft, natural shading. Delicate pencil work emphasizes the subject's quiet expression, warm eyes, and subtle hair details."),
  ...addedStudentImage(34, "pink-in-motion", "Pink in Motion", villarinaArtist, villarinaFolder, "Artwork 7.jpg", "Flowers and movement", "Floral painting", "Vivid crimson and pink blossoms burst through deep green, teal, and violet foliage in expressive, thick medium. Spontaneous, layered strokes focus on natural rhythm and the vibrant life of wild flowers."),
  ...addedStudentImage(34, "under-the-rainbow", "Under the Rainbow", villarinaArtist, villarinaFolder, "Artwork 8.jpg", "Fantasy and friendship", "Character illustration", "Finn, Jake, Marceline, Princess Bubblegum, and Lady Rainicorn gather beneath an arched canopy of colorful branches and hanging lanterns. Whimsical linework and storybook charm bring the beloved characters together in a cheerful fantasy scene."),
  ...addedStudentImage(34, "profile-in-ink", "Profile in Ink", villarinaArtist, villarinaFolder, "Artwork 9.jpg", "Portraiture and style", "Ink portrait", "A candid over-the-shoulder portrait is rendered in confident, minimal ink contours and light cross-hatching. This study showcases Shan's interest in capturing distinct angles, high collars, and individual style."),
  ...addedStudentImage(34, "quiet-gaze", "Quiet Gaze", villarinaArtist, villarinaFolder, "Artwork 10.jpg", "Quiet expression", "Graphite portrait", "Soft graphite contours render tousled dark hair and a reflective, gentle upward expression. The airy aesthetic emphasizes the subject's quiet, intimate gaze."),
  ...addedStudentImage(34, "sketchbook-study", "Sketchbook Study", villarinaArtist, villarinaFolder, "Artwork 11.jpg", "Observation and character", "Ballpoint pen drawing", "An observational profile study in ballpoint pen captures a young man wearing round wire-rimmed glasses. Immediate, layered contours capture a candid moment of contemplation."),
  ...addedStudentImage(34, "chickadee", "Chickadee", villarinaArtist, villarinaFolder, "Artwork 12.jpg", "Nature and observation", "Bird illustration", "A small songbird perches delicately on a budding twig, rendered with fine tonal contrasts and soft feather textures. Careful observation of posture and light brings quiet realism to the page."),
  ...addedStudentImage(34, "windswept-wink", "Windswept Wink", villarinaArtist, villarinaFolder, "Artwork 13.jpg", "Expression and personality", "Graphite portrait", "Drawn on a subtle grid, this expressive portrait captures a playful wink, wind-tousled hair, and a delicate cross pendant. Rich graphite shading across the skin and clothing gives the likeness striking depth and personality."),
  ...addedStudentImage(34, "koi-daydream", "Koi Daydream", villarinaArtist, villarinaFolder, "Artwork 14.jpg", "Dreamlike portraiture", "Oil pastel portrait", "An expressive portrait in vibrant oil pastels is surrounded by swimming goldfish and floating bubbles. Bold color juxtapositions transform the human subject into a luminous, dreamlike vision."),
  ...addedStudentImage(34, "garden", "Garden", villarinaArtist, villarinaFolder, "Artwork 15.jpg", "Flowers and color", "Oil pastel painting", "Dense, jewel-toned blossoms in coral, violet, blue, and marigold are framed by thick emerald outlines. Richly layered oil pastels create the glowing effect of a botanical stained-glass pattern."),
  ...addedStudentImage(34, "keepsake", "Keepsake", villarinaArtist, villarinaFolder, "Artwork 16.jpg", "Memory and affection", "Ink and pencil illustration", "Five miniature ink-and-pencil character vignettes are arranged around a handwritten cursive note on vintage-style stationery. Together, the tiny portraits and warm personal message form a heartfelt visual keepsake."),
  addedStudentThanks(34, villarinaArtist),
]

const profugoFolder = "Profugo Mark Ron Reniel T"
const profugoArtist = "MARK RON RENIEL T. PROFUGO"
const profugoBio = "Mark Ron Reniel T. Profugo is a Bachelor of Arts in Broadcasting student at Bicol University. As a student and aspiring artist, he uses creativity to express his ideas, experiences, and emotions through different forms of art. He finds inspiration in the simple things around him, from peaceful views and familiar places to meaningful moments in his everyday life. Through photography, drawing, digital design, and video, he turns these experiences into artworks that reflect his personality, interests, and journey as a student. His background in broadcasting also shapes the way he approaches art. He sees creativity as a way to communicate stories, share perspectives, and connect with other people. With every project, he continues to explore his skills, develop his own style, and gain confidence in expressing himself. For him, art is more than creating something beautiful; it is a way of giving meaning to his experiences and sharing a part of who he is."
const profugoWorks = [
  addedStudentCover(35, profugoFolder, profugoArtist, "Thumbnail.jpg", "Photography · Drawing · Digital design · Video", profugoBio),
  ...addedStudentImage(35, "a-quiet-walk-home", "A Quiet Walk Home", profugoArtist, profugoFolder, "Artwork no. 1", "Everyday moments", "Photography", "This photograph was taken while I was walking home. I noticed the bright light shining through the clouds and the silhouettes of the trees, so I decided to capture the moment. The contrast between the dark surroundings and the soft light creates a peaceful and slightly mysterious atmosphere. For me, this photograph shows how ordinary moments can become meaningful when we take time to notice our surroundings. Even after a long day, a simple view on the way home can offer a moment of calm and appreciation."),
  ...addedStudentImage(35, "the-exit-hallway-of-the-old-cal-building", "The Exit Hallway of the Old CAL Building", profugoArtist, profugoFolder, "Artwork no. 2", "Campus and memory", "Drawing", "This drawing was created as a performance task for our Visual Arts subject. We were asked to draw a scenery from Bicol University campus, and I chose the exit hallway of the old College of Arts and Letters (CAL) building. I chose this place because walking through that hallway after a tiring day of studying and completing school activities gives me a comforting feeling. It feels like a small moment of freedom and relief after spending hours inside the building. Through this artwork, I wanted to show not only a familiar part of the campus but also the peaceful feeling and memories connected to it."),
  ...addedStudentImage(35, "reniel-the-star-of-albay", "Reniel: The Star of Albay", profugoArtist, profugoFolder, "Artwork no. 3", "Confidence and ambition", "Concert poster", "This concert poster was made as a performance task for our Performance Task subject. I designed it around the idea of a solo concert, featuring a performer, a microphone, musical notes, and event details. I chose the name Reniel and presented the character as a young person with a big dream of performing on stage. The colors and bold lettering are meant to catch the audience's attention and create excitement for the event. More than promoting an imagined concert, this poster represents confidence, creativity, and the courage to share one's talent and pursue a dream."),
  ...addedStudentImage(35, "offstage-who-am-i", "Offstage: Who Am I When Nobody's Watching?", profugoArtist, profugoFolder, "Artwork no. 4", "Identity and social roles", "Digital poster", "This digital poster was created for our Media Theory subject and is based on Erving Goffman's Dramaturgical Analysis. It explores how people perform different roles depending on the situations they are in, such as being a student, a worker, a friend, or a family member. The theater masks represent the roles and identities people show to others, while the shadowy figures and question mark suggest that there may be parts of ourselves that are not always seen. The title asks viewers to think about who they are when they are away from the expectations of other people. Through this poster, I wanted to show that everyday life can be understood like a performance, where we present different sides of ourselves in different settings."),
  ...addedStudentVideo(35, "my-first-radio-airing", "My First Radio Airing", profugoArtist, profugoFolder, "Artwork no. 5", "Broadcasting and confidence", "Radio DJ video", "This video documents my first experience going on air as a radio DJ. It was created as a performance task for our Production in Broadcasting subject, where I had the opportunity to do ad-libs and speak on the radio. Since it was my first time, the experience was both exciting and challenging. I had to express myself naturally, keep the delivery engaging, and become comfortable speaking to an audience through the microphone. This video is meaningful to me because it captures one of my first steps in applying what I have learned in broadcasting. It also reminds me that confidence and skill develop through actual experience and practice."),
  addedStudentThanks(35, profugoArtist),
]

const dexisneFolder = "DEXISNE, TONI JONES"
const dexisneArtist = "TONI JONES DEXISNE"
const dexisneBio = "Toni Jones Dexisne sees art as a way of giving meaning to things often overlooked. She explores how colors, shapes, and details can turn ordinary ideas into something worth looking at. Her creativity is inspired by familiar places, shared experiences, and emotions. She wants each artwork to tell a story and leave something memorable."
const dexisneWorks = [
  addedStudentCover(36, dexisneFolder, dexisneArtist, "thumbnail_.jpg", "Illustration · Poster design", dexisneBio),
  ...addedStudentImage(36, "our-quiet-corner", "Our Quiet Corner", dexisneArtist, dexisneFolder, "Artwork 1.jpg", "School and belonging", "Illustration", "This piece is my love letter to the places that shape us — the school grounds, the familiar streets, the trees that stand like old friends watching over every passing day. I kept the lines clean and warm, using bright yellow for the building to feel welcoming, and deep earthy brown for the trees to feel grounded. It isn’t just a building; it’s a safe space, a beginning, a place where stories start. I wanted it to feel calm, like that quiet moment before the day begins — simple, honest, and full of possibility."),
  ...addedStudentImage(36, "let-your-voice-be-heard", "Let Your Voice Be Heard", dexisneArtist, dexisneFolder, "Artwork 2.jpg", "Music and courage", "Illustrated poster", "Here, I wanted to capture that powerful, glowing moment when someone finds their courage to stand in the light. The circular backdrop isn’t just a spotlight — it’s passion, it’s stage, it’s that fire inside that makes you stand tall. I used a silhouette because singing belongs to everyone — no face needed, just the heart and the voice. Soft warm tones keep it gentle, but bold lines show strength. It’s not just about a competition; it’s about every soul daring to share what they carry inside."),
  addedStudentThanks(36, dexisneArtist),
]

const grajoFolder = "GRAJO, BIANCA T"
const grajoArtist = "BIANCA T. GRAJO"
const grajoBio = "Bianca has been a natural leader since her elementary years. Even as a young student, she loved expressing herself through colors and drawings, seeing art as a gentle yet powerful way to share her thoughts and feelings. She was thoughtful and quick to lend a hand to anyone who needed it. As she grew older and took on roles as a student leader, her passion for helping others grew stronger. She enjoyed organizing activities and projects that brought people together, especially those that reached out to communities in need. For Bianca, art and leadership go hand in hand: her creative works speak messages of hope, equality, and kindness, while her service turns those ideals into action. She believes true art is not just what we create with our hands, but also what we do for others. Every piece she makes reflects her heart: vibrant, hopeful, and ready to brighten someone else’s day."
const grajoWorks = [
  addedStudentCover(37, grajoFolder, grajoArtist, "Thumbnail.jpg", "Illustration · Music · Community service", grajoBio),
  ...addedStudentImage(37, "bia-and-the-beat", "BIA and the Beat", grajoArtist, grajoFolder, "Artwork 1.PNG", "Music and self-expression", "Illustrated music poster", "BIA and the Beat captures the quiet strength and passion of a young woman deeply connected to music. With a soft yet determined gaze, BIA represents every dreamer who finds her voice and purpose through the rhythm within. The warm golden glow behind her symbolizes hope, creativity, and a bright future, reminding us that staying true to yourself can help your own rhythm lead you home."),
  ...addedStudentVideo(37, "communication", "Communication", grajoArtist, grajoFolder, "Communication.mp4", "Listening and understanding", "Community storytelling video", "This video explores the meaning and value of communication through relatable experiences within families, among close friends, and in leadership. It shows how misunderstandings can happen when words are left unsaid or people do not truly listen, and how distance grows when someone feels unheard. Communication involves more than speaking clearly: it takes patience, empathy, and a willingness to understand what others are trying to express. Strong relationships are built through open, honest communication that helps every person feel seen, respected, and valued."),
  ...addedStudentVideo(37, "community-service", "Community Service", grajoArtist, grajoFolder, "Community Service.mp4", "Service and community care", "Documentary video", "This video documents a community service effort organized by KAMAFIL — Kapisanan ng Mag-aaral sa Filipino of Casiguran Technical Vocational School — led by Bianca Grajo under the guidance of Dr. April Anne D. Lasala, in partnership with the Alpha Phi Sigma Sorority and the SK of Lungib. After Super Typhoon Kristine struck in October 2024, the outreach brought aid and relief to senior citizens in Lungib, Casiguran, Sorsogon. Students, school officials, and community organizations worked together to share resources and support residents during a difficult time."),
  ...addedStudentVideo(37, "bangon-oragon", "Bangon Oragon!", grajoArtist, grajoFolder, "Bangon Oragon!.mp4", "Disaster relief and solidarity", "Community service video", "This video follows KAMAFIL as members go door to door in Lungib, Casiguran, Sorsogon, bringing relief aid directly to senior citizens affected by Typhoon Kristine. The group visited residents at home, including people who could not easily travel to a central distribution point. Barangay Lungib officials accompanied the team, offered support, and helped identify families who needed assistance. Together, students and local leaders turned community service into direct action and worked to make sure no one was left behind."),
  ...addedStudentImage(37, "kamafil-logo", "KAMAFIL Logo", grajoArtist, grajoFolder, "KAMAFIL LOGO.jpg", "Learning and student identity", "Organization logo", "The KAMAFIL logo represents the organization's commitment to education, skills development, creativity, and excellence. Its navy-blue calligraphic design conveys strength, unity, and identity; the golden sun and rays suggest hope, enlightenment, and opportunity; and the feather represents knowledge, learning, wisdom, and creativity. Together, these elements express a commitment to nurturing student talent and preparing for a brighter future."),
  addedStudentThanks(37, grajoArtist),
]

const lasalitaFolder = "Lasalita, Kirby"
const lasalitaArtist = "KIRBY M. LASALITA"
const lasalitaBio = "Kirby M. Lasalita (Kib) is a BA Broadcasting 2B student at Bicol University. He finds freedom through stories, movement, gestures, and expressing emotions through dance. Dancing is not only a passion for him; it is also an escape, a safe space, and a place where his soul feels free. He creates choreography for folk dance, modern dance, hip-hop, and other styles, sometimes developing ideas with others and sometimes drawing inspiration from social media. He is still learning, improving his skills, finding his creativity, and exploring new styles. Through dancing, he finds strength, confidence, and a version of himself that feels limitless."
const lasalitaDanceDescription = "These PATHFIT performances show three different dances that bring energy, creativity, and passion. Each dance has its own steps, movements, and style, choreographed and taught by Kirby with help and ideas from his blockmate. As instructor and choreographer, he guided his blockmates as they learned and practiced the steps. Together, the performances show teamwork, confidence, and a shared love of expressing themselves through music and dance."
const lasalitaWorks = [
  addedStudentCover(38, lasalitaFolder, lasalitaArtist, "Thumbnail.png", "Dance · Choreography · Poster design", lasalitaBio),
  ...addedStudentVideo(38, "pathfit-folk-dance-1", "PATHFIT Folk Dance Performance 1", lasalitaArtist, lasalitaFolder, "Art. 1- Pathfit Dance Choreo (Folk Dance).mp4", "Dance and teamwork", "Folk dance performance · MP4", lasalitaDanceDescription),
  ...addedStudentVideo(38, "pathfit-folk-dance-2", "PATHFIT Folk Dance Performance 2", lasalitaArtist, lasalitaFolder, "Art. 2 - Pathfit Dance Choreo (Folk Dance).mp4", "Dance and teamwork", "Folk dance performance · MP4", lasalitaDanceDescription),
  ...addedStudentVideo(38, "pathfit-modern-dance", "PATHFIT Modern Dance Performance", lasalitaArtist, lasalitaFolder, "Art. 3 - Pathfit Dance Choreo (Modern Dance).mp4", "Dance and teamwork", "Modern dance performance · MP4", lasalitaDanceDescription),
  ...addedStudentImage(38, "dancing-behind-the-deadline", "Dancing Behind the Deadline", lasalitaArtist, lasalitaFolder, "Art. 4 - Dancing Behind The Deadline_.png", "Student life and creative expression", "Movie poster", "Dancing Behind the Deadline portrays the challenges of being a student performer. Even with deadlines, responsibilities, and school tasks, there is still room to dance. Dance becomes an escape, a source of hope, and a way to express emotions while continuing to pursue a passion amid life's demands."),
  addedStudentThanks(38, lasalitaArtist),
]

const veranoFolder = "Verano, Princess Kate C"
const veranoArtist = "PRINCESS KATE C. VERANO"
const veranoBio = "Princess Kate Verano is an artist drawn to complicated, unconventional, and thought-provoking artworks. She enjoys experimenting with intricate details, unusual concepts, and symbolism that allow her creations to carry meanings beyond their visual appearance. At the same time, she appreciates simplicity, especially when a minimal design can communicate a profound message. Her artworks often explore emotions, personal experiences, and ideas that may be difficult to express through words. She believes that art does not always have to be beautiful, realistic, or easily understood to be meaningful. Sometimes, the most unexpected details hold the deepest stories. For Princess Kate Verano, art is more than a visual expression; it is a way of translating thoughts, emotions, and experiences into something others can see and interpret. She finds beauty in complexity, depth in simplicity, and meaning in details that others might overlook. Ultimately, she creates not only to be seen, but also to make people feel, question, and think."
const veranoWorks = [
  addedStudentCover(39, veranoFolder, veranoArtist, "Rakista.jpg", "Concert poster · Movie poster · Song cover", veranoBio),
  ...addedStudentImage(39, "rakista", "Rakista", veranoArtist, veranoFolder, "Rakista.jpg", "Music and identity", "Concert poster", "Rakista is a concert poster featuring a self-portrait that represents the deep connection between a person and music. The skeletal bones piercing through the woman's head symbolize music taking root within her, showing how deeply it has become part of her identity. The skeleton represents music itself, while the wounds suggest that music is not merely something she listens to but something she carries within her. It portrays music as a passion that lives, grows, and becomes inseparable from who she is."),
  ...addedStudentImage(39, "unwritten-destination", "A(U)nwritten Destination", veranoArtist, veranoFolder, "A(U)nwritten Destination.png", "Life's uncertain journey", "Movie poster", "A(U)nwritten Destination is a movie poster inspired by life's unpredictable journey, portrayed through the metaphor of a roller coaster. It follows the idea that life does not always go according to plan, and not everyone knows where the journey will lead. Like a roller coaster, life is filled with unexpected turns, challenges, and experiences that shape who we become. The poster represents the courage to keep moving forward despite uncertainty, reminding us that not every story has a predetermined ending because some destinations are meant to remain unwritten."),
  ...addedStudentImage(39, "ingkudan", "Ingkudan", veranoArtist, veranoFolder, "Ingkudan.jpg", "Friendship and unresolved loss", "Song cover", "Ingkudan tells the story of a friendship that ended without a proper goodbye or closure. It portrays a girl haunted by memories of someone who was once an important part of her life. Although time passes, she struggles to let go of their shared experiences as the past continues to follow her. The contrasting scenes and the girl's presence symbolize the emotional weight of memories that refuse to fade. It reflects how losing someone without knowing why or having the chance to say goodbye can leave a lasting emptiness, making it difficult to find joy in the present and move forward."),
  addedStudentThanks(39, veranoArtist),
]

const manzanillaFolder = "MANZANILLA, Melabel Faith C"
const manzanillaArtist = "MELABEL FAITH C. MANZANILLA"
const manzanillaArtistProfile = {
  id: 'student-40-manzanilla-profile',
  title: 'Meet the artist',
  artist: manzanillaArtist,
  year: '2026',
  category: 'Artist profile',
  medium: 'Poetry · Artist profile',
  mediaType: 'artist-profile',
  isArtistProfile: true,
  description: `Melabel “Mela” Manzanilla is a Bicolano poet who spent most of her life in other places. Spending her childhood in Cebu and growing up as a teenager in the Pacific country of Papua New Guinea, Mela grew up as a third-culture kid. These constant moving influences the medium of her pieces, often written in English. A frustrated daughter of two busy pastors, she often finds herself in difficult situations that require her to fend for herself and ask uncomfortable questions. She puts these experiences and questions into writing, hoping to one day find answers.`,
}
const manzanillaWorks = [
  addedStudentCover(40, manzanillaFolder, manzanillaArtist, "Thumbnail.jpg", "PDF artwork"),
  {
    id: "student-40-manzanilla-poems",
    title: "Poems_ CerManza Mela",
    artist: manzanillaArtist,
    year: "2026",
    category: "Poetry",
    medium: "PDF",
    mediaType: "pdf",
    mediaUrl: addedStudentAsset(manzanillaFolder, "Poems_ CerManza Mela.pdf"),
    isFullFrameArtwork: true,
  },
  addedStudentThanks(40, manzanillaArtist),
]

const img0417Work = {
  id: 'artwork-img-0417',
  title: 'IMG_0417',
  artist: 'IMG_0417',
  year: '2026',
  category: 'Artwork',
  medium: 'PNG image',
  mediaType: 'image',
  image: '/images/artworks/2B%20Broadcasting.PNG',
  isFullFrameArtwork: true,
}

export const collectionsByStudentNumber = {
  1: [img0417Work],
  2: jaslieWorks,
  3: jersonWorks,
  4: reaWorks,
  5: nhecaWorks,
  6: janicaWorks,
  7: rheadelWorks,
  8: airineWorks,
  9: francheskaWorks,
  10: princessWorks,
  11: casimiroWorks,
  12: delRosarioWorks,
  13: mangampoWorks,
  14: atunWorks,
  15: litanaWorks,
  16: llanetaWorks,
  17: sanchezWorks,
  18: estanolWorks,
  19: araoWorks,
  20: austriaWorks,
  21: bronWorks,
  22: franceWorks,
  23: alyzaWorks,
  24: realubitWorks,
  25: narizWorks,
  26: palomaWorks,
  27: ramiloWorks,
  28: anicieteWorks,
  29: gonzalesWorks,
  30: torresWorks,
  31: llandelarWorks,
  32: bagasalaWorks,
  33: villarazaWorks,
  34: villarinaWorks,
  35: profugoWorks,
  36: dexisneWorks,
  37: grajoWorks,
  38: lasalitaWorks,
  39: veranoWorks,
  40: manzanillaWorks,
}

export const artistProfilesByStudentNumber = {
  5: nhecaArtistProfile,
  6: janicaArtistProfile,
  7: rheadelArtistProfile,
  8: airineArtistProfile,
  11: casimiroArtistProfile,
  12: delRosarioArtistProfile,
  13: mangampoArtistProfile,
  40: manzanillaArtistProfile,
}
