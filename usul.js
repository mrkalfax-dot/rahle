// Tecvid kuralları ve usul metinleri. Uzatma ölçüleri: Fatih Çollak, islamveihsan.com (Âsım kıraati, Hafs rivayeti)
const KURAL = {
  muttasil: { ad: 'Medd-i muttasıl', r: ['#b5333f', '#f28b90'], e: 4, n: 'Med harfinden sonra aynı kelimede hemze gelir. 4 elif uzatılır.' },
  munfasil: { ad: 'Medd-i munfasıl', r: ['#b8610f', '#f0a968'], e: 4, n: 'Med harfi kelimenin sonunda, hemze sonraki kelimenin başındadır. Genelde 4 elif uzatılır, 1 ile 5 arası caizdir. Zamirden sonra hemze gelince de böyledir.' },
  lazim: { ad: 'Medd-i lâzım', r: ['#86204f', '#f08fc0'], e: 4, n: 'Med harfinden sonra şedde veya kalıcı sükûn gelir. Her zaman 4 elif uzatılır.' },
  ariz: { ad: 'Medd-i ârız', r: ['#8a6d10', '#d9c25f'], e: 4, n: 'Ayet sonunda durunca son harf sakin olur. Tûl 4, tevassut 2-3, kasr 1 elif okunur. Bir okuyuşta seçtiğin ölçüyü koru.' },
  lin: { ad: 'Medd-i lîn', r: ['#8a6d10', '#d9c25f'], e: 3, n: 'Üstünden sonra sakin vav veya yâ, ardından durulan harf gelir. Son harf üstünlüyse tûl 3, tevassut 2, kasr 1 elif okunur.' },
  gunneli: { ad: 'İdğam-ı mea\'l-gunne', r: ['#23804a', '#7bd09a'], e: 1.5, n: 'Sakin nun veya tenvin ي ن م و harflerine, sakin mim de mime katılır. Ses genizden tutulur.' },
  gunne: { ad: 'Şeddeli nun ve mim', r: ['#23804a', '#7bd09a'], e: 1.5, n: 'Şeddeli nun ve mimde ses genizden tutulur, sonra harekesi okunur.' },
  ihfa: { ad: 'İhfa', r: ['#7446a0', '#c6a3ec'], e: 1.5, n: 'Sakin nun veya tenvinden sonra ihfa harfleri gelir: ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك. Nun gizlenir, dil damağa değmeden gunneyle tutulur.' },
  dudak: { ad: 'Dudak ihfası', r: ['#7446a0', '#c6a3ec'], e: 1.5, n: 'Sakin mimden sonra be gelir. Mim hafifçe gizlenir, gunneyle tutulur.' },
  iklab: { ad: 'İklab', r: ['#2a5fb0', '#92b8f5'], e: 1.5, n: 'Sakin nun veya tenvinden sonra be gelir. Nun mime çevrilir, gunneyle okunur.' },
  kalkale: { ad: 'Kalkale', r: ['#0d7f9c', '#6fcde4'], n: 'ق ط ب ج د harfleri sakin okununca mahreçte kuvvetlice titretilir. Ayet sonunda daha belirgindir.' },
  gunnesiz: { ad: 'Gunnesiz idğamlar', r: ['#66762a', '#b9c97a'], n: 'Bilâ gunne (nun veya tenvinden sonra ل ر), misleyn, mütecaniseyn ve mütekaribeyn. İlk harf ikinciye katılır, gunne yapılmaz.' },
  semsi: { ad: 'İdğam-ı şemsiyye', r: ['#7d8783', '#8f9c98'], n: 'El takısının lâmı okunmaz, sonraki harfe şeddeyle geçilir.' }
};
// kuran.json içindeki kural numaraları
const TK = ['muttasil', 'munfasil', 'lazim', 'ariz', 'lin', 'gunneli', 'gunne', 'ihfa', 'dudak', 'iklab', 'kalkale', 'gunnesiz', 'semsi'];
// Secavendler: islamveihsan.com, Kur'an-ı Kerim'deki duraklar. Son alan rehberde gösterilen harftir.
const ISARET = [
  ['\u06d8', 'Vakf-ı lâzım', 'Mutlaka durulur, geçilirse anlam bozulur.', 'م'], ['\u0615', 'Vakf-ı mutlak', 'Durmak daha uygundur, geçmek de caizdir.', 'ط'],
  ['\u06da', 'Vakf-ı câiz', 'Durmak da geçmek de caizdir, durmak daha uygundur.', 'ج'], ['\u0617', 'Vakf-ı mücevvez', 'Geçmek daha uygundur, durmak da caizdir.', 'ز'],
  ['\u08d5', 'Vakf-ı murahhas', 'Geçmek daha uygundur, nefes yetmezse durulabilir.', 'ص'], ['\u06d9', 'Lâ', 'Durulmaz. Durulursa geriden alınır. Ayet sonundaysa geri almak gerekmez.', 'لا'],
  ['\u08d7', 'Kaf', 'Durmak da geçmek de caizdir, geçmek tercih edilir.', 'ق'], ['\u08de', 'Kıf', 'Durmak uygundur.', 'قف'],
  ['\u08d6', 'Ayn', 'Konunun tamamlandığı yerdir. Namazda burada rükûa gitmek uygundur.', 'ع'], ['\u06db', 'Muânaka', 'Yakın iki yerde bulunur. Birinde durulursa diğerinde durulmaz.', '∴'],
  ['\u06dc', 'Sekte', 'Nefes almadan kısa bir süre ses kesilir, sonra devam edilir.', 'س'],
  ['\u08d9', 'Küçük nun', 'Tenvinden sonra vasıl hemzesi gelince araya esreli nun girer ve öyle geçilir.'], ['\u06ea', 'İmale', 'Râ\'nın üstünü esreye doğru eğilerek okunur, sesi e ile i arasındadır.'],
  ['\u06eb', 'İşmam', 'Şeddeli nun tutulurken dudaklar ötre okur gibi öne toplanır.'], ['\u06ec', 'Teshil', 'İkinci hemze, hemze ile elif arasında yumuşak okunur.'], ['\u06e3', 'Sin okunur', 'Sad harfinin altındaki küçük sin, bu kelimenin sin ile okunduğunu gösterir.']
];
const KISA = ['', 'Uzatılmayan harf', 'اُو۬لٰٓئِكَ ve اَنَا۬ gibi kelimelerde altında küçük işaret olan harf uzatılmaz, hareke kısa okunur.'];
const UZUN = ['', 'Uzatılan ötre', 'دَاوُ۫دَ gibi kelimelerde altında küçük yuvarlak olan ötreli harf 1 elif uzatılarak okunur.'];
const OZEL = [
  ['Sekte', 'Dört yerde nefes almadan kısa süre durulur.', [[18, 1], [36, 52], [75, 27], [83, 14]]], ['İmale', 'مَجْرٰیهَا kelimesinde râ, e ile i arasında bir sesle okunur.', [[11, 41]]],
  ['İşmam', 'تَاْمَنَّا kelimesinde nun tutulurken dudaklar öne toplanır.', [[12, 11]]], ['Teshil', 'ءَاَعْجَمِیٌّ kelimesinde ikinci hemze yumuşatılır.', [[41, 44]]],
  ['Sad yazılıp sin okunan', 'Küçük sin işareti olan iki kelime.', [[2, 245], [7, 69]]], ['Uzatılan zamir', 'فٖیهٖ مُهَانًا kelimesinde zamir, kuralın dışında 1 elif uzatılır.', [[25, 69]]]
];
const USUL = [
  ['Önce dinle, sonra yüzünden oku', 'Diyanet programında öğrenci ezberleyeceği sayfayı önce hocasından veya kayıttan dinler, yanlış okunabilecek yerler ona gösterilir. Yanlış yerleşen ezberi düzeltmek zordur. Bu yüzden ders üç okumayla ve tecvid notlarıyla başlar.', ['Diyanet Hafızlık Eğitim Programı 2024', 'https://egitimhizmetleri.diyanet.gov.tr/Documents/Haf%C4%B1zl%C4%B1k%20E%C4%9Fitim%20Program%C4%B1%20-%202024.pdf']],
  ['Ayet ayet, üçer üçer', 'Her parça üç kez bakarak, üç kez ezberden okunur. Takılırsan sayım baştan başlar. Sonra parça bir öncekine bağlanır, ardından dersin başından oraya kadar okunur. Önceki dersin sonu da yeni derse bağlanır.', ['3×3 usulü', 'https://riwaqalquran.com/?p=18678']],
  ['Beş satırlık ders', 'Türkiye\'deki kurslarda sayfa beşer satırlık parçalara bölünüp ayrı ayrı dinletilir. Uygulama aynı ölçüyle başlar, istersen değiştirirsin.', ['İslam ve İhsan, ezberleme teknikleri', 'https://www.islamveihsan.com/kuran-i-kerimi-ezberleme-teknikleri.html/amp']],
  ['Perdeyi yavaşça kapat, sonra ezberden oku', 'Öğrenme araştırmaları tekrar okumak yerine hafızadan çağırmayı ve çalışmayı günlere yaymayı öneriyor. Perde adımında kelimeler azar azar gizlenir, son okuyuş tamamen ezberdendir.', ['Carpenter, Pan ve Butler, Nature Reviews Psychology', 'https://www.nature.com/articles/s44159-022-00089-1']],
  ['Yatmadan önce, ertesi gün, 1 hafta, 2 hafta, 1 ay', 'Ders o gece, ertesi gün, bir hafta, iki hafta ve bir ay sonra geri gelir. Takıldığın ders ertesi gün yeniden sorulur. Sayfa başına üç kelimeden çok takılırsan ders ham sayılır ve aralıklar baştan başlar.', ['İslam ve İhsan, ezberleme teknikleri', 'https://www.islamveihsan.com/kuran-i-kerimi-ezberleme-teknikleri.html/amp']],
  ['Ham ve has birlikte', 'Hafızlıkta yeni sayfaya ham, pekişmiş sayfaya has denir. Diyanet programı hası bırakıp yalnız ham vermeyi doğru bulmaz ve 35 günde bir tam dönüş yaptırır. Burada da tekrarlar yeni dersten önce gelir. Oturan komşu dersler birleşip sayfa sayfa okunur, has olan sayfa 35 günde bir döner. Bir ara verirsen biriken tekrarlar günlere bölünür, erimeden yeni ders verilmez.', ['Diyanet Hafızlık Eğitim Programı 2024', 'https://egitimhizmetleri.diyanet.gov.tr/Documents/Haf%C4%B1zl%C4%B1k%20E%C4%9Fitim%20Program%C4%B1%20-%202024.pdf']],
  ['Bir hocaya dinlet', 'Uygulama okuyuşunu denetleyemez. Tecvid işaretleri yol gösterir, ama okuyuşun doğruluğu fem-i muhsin bir hocayla kesinleşir.', ['Fatih Çollak, okuma kuralları', 'https://www.islamveihsan.com/kuran-i-kerim-okuma-kurallari.md']]
];
