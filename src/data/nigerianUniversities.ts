export interface NigerianUniversity {
  id: string;
  name: string;
  shortName: string;
  category: 'federal' | 'state' | 'private';
  state: string;
  hasMedicalSchool: boolean;
  medicalCollegeName?: string;
}

export const NIGERIAN_UNIVERSITIES: NigerianUniversity[] = [
  // ==========================================
  // FEDERAL UNIVERSITIES (NIGERIA)
  // ==========================================
  {
    id: 'ui',
    name: 'University of Ibadan',
    shortName: 'UI',
    category: 'federal',
    state: 'Oyo',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine, University of Ibadan (UCH)'
  },
  {
    id: 'oau',
    name: 'Obafemi Awolowo University, Ile-Ife',
    shortName: 'OAU',
    category: 'federal',
    state: 'Osun',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences, OAU (OAUTHC)'
  },
  {
    id: 'unilag',
    name: 'University of Lagos',
    shortName: 'UNILAG',
    category: 'federal',
    state: 'Lagos',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine, University of Lagos (CMUL / LUTH)'
  },
  {
    id: 'abu',
    name: 'Ahmadu Bello University, Zaria',
    shortName: 'ABU',
    category: 'federal',
    state: 'Kaduna',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medical Sciences, ABU (ABUTH)'
  },
  {
    id: 'unn',
    name: 'University of Nigeria, Nsukka / Enugu',
    shortName: 'UNN',
    category: 'federal',
    state: 'Enugu',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine, UNN (UNTH Ituku-Ozalla)'
  },
  {
    id: 'uniben',
    name: 'University of Benin',
    shortName: 'UNIBEN',
    category: 'federal',
    state: 'Edo',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medical Sciences, UNIBEN (UBTH)'
  },
  {
    id: 'unilorin',
    name: 'University of Ilorin',
    shortName: 'UNILORIN',
    category: 'federal',
    state: 'Kwara',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences, UNILORIN (UITH)'
  },
  {
    id: 'unijos',
    name: 'University of Jos',
    shortName: 'UNIJOS',
    category: 'federal',
    state: 'Plateau',
    hasMedicalSchool: true,
    medicalCollegeName: 'Faculty of Medical Sciences, UNIJOS (JUTH)'
  },
  {
    id: 'unical',
    name: 'University of Calabar',
    shortName: 'UNICAL',
    category: 'federal',
    state: 'Cross River',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medical Sciences, UNICAL (UCTH)'
  },
  {
    id: 'uniport',
    name: 'University of Port Harcourt',
    shortName: 'UNIPORT',
    category: 'federal',
    state: 'Rivers',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences, UNIPORT (UPTH)'
  },
  {
    id: 'unimaid',
    name: 'University of Maiduguri',
    shortName: 'UNIMAID',
    category: 'federal',
    state: 'Borno',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medical Sciences, UNIMAID (UMTH)'
  },
  {
    id: 'udus',
    name: 'Usmanu Danfodiyo University, Sokoto',
    shortName: 'UDUS',
    category: 'federal',
    state: 'Sokoto',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences, UDUS (UDUTH)'
  },
  {
    id: 'unizik',
    name: 'Nnamdi Azikiwe University, Awka / Nnewi',
    shortName: 'UNIZIK',
    category: 'federal',
    state: 'Anambra',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences, UNIZIK (NAUTH Nnewi)'
  },
  {
    id: 'buk',
    name: 'Bayero University, Kano',
    shortName: 'BUK',
    category: 'federal',
    state: 'Kano',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences, BUK (AKTH)'
  },
  {
    id: 'uniabuja',
    name: 'University of Abuja',
    shortName: 'UNIABUJA',
    category: 'federal',
    state: 'FCT Abuja',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences, UNIABUJA (UATH Gwagwalada)'
  },
  {
    id: 'fuhsi',
    name: 'Federal University of Health Sciences, Ila-Orangun',
    shortName: 'FUHSI',
    category: 'federal',
    state: 'Osun',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine and Health Sciences'
  },
  {
    id: 'fuhso',
    name: 'Federal University of Health Sciences, Otukpo',
    shortName: 'FUHSO',
    category: 'federal',
    state: 'Benue',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine & Medical Sciences'
  },
  {
    id: 'fuhsa',
    name: 'Federal University of Health Sciences, Azare',
    shortName: 'FUHSA',
    category: 'federal',
    state: 'Bauchi',
    hasMedicalSchool: true,
    medicalCollegeName: 'Faculty of Basic Clinical Sciences'
  },
  {
    id: 'ae-funai',
    name: 'Alex Ekwueme Federal University, Ndufu-Alike',
    shortName: 'AE-FUNAI',
    category: 'federal',
    state: 'Ebonyi',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medical Sciences'
  },
  {
    id: 'fuoye',
    name: 'Federal University, Oye-Ekiti',
    shortName: 'FUOYE',
    category: 'federal',
    state: 'Ekiti',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine & Health Sciences'
  },
  {
    id: 'fud',
    name: 'Federal University, Dutse',
    shortName: 'FUD',
    category: 'federal',
    state: 'Jigawa',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine'
  },
  {
    id: 'fulafia',
    name: 'Federal University, Lafia',
    shortName: 'FULAFIA',
    category: 'federal',
    state: 'Nasarawa',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine'
  },
  {
    id: 'fulokoja',
    name: 'Federal University, Lokoja',
    shortName: 'FULOKOJA',
    category: 'federal',
    state: 'Kogi',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences'
  },
  {
    id: 'atbu',
    name: 'Abubakar Tafawa Balewa University, Bauchi',
    shortName: 'ATBU',
    category: 'federal',
    state: 'Bauchi',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medical Sciences'
  },
  {
    id: 'mau',
    name: 'Modibbo Adama University, Yola',
    shortName: 'MAU',
    category: 'federal',
    state: 'Adamawa',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medical Sciences'
  },
  {
    id: 'futo',
    name: 'Federal University of Technology, Owerri',
    shortName: 'FUTO',
    category: 'federal',
    state: 'Imo',
    hasMedicalSchool: true,
    medicalCollegeName: 'School of Health Technology'
  },
  {
    id: 'futa',
    name: 'Federal University of Technology, Akure',
    shortName: 'FUTA',
    category: 'federal',
    state: 'Ondo',
    hasMedicalSchool: true,
    medicalCollegeName: 'School of Health and Health Technology'
  },
  {
    id: 'futminna',
    name: 'Federal University of Technology, Minna',
    shortName: 'FUTMINNA',
    category: 'federal',
    state: 'Niger',
    hasMedicalSchool: false
  },
  {
    id: 'funaab',
    name: 'Federal University of Agriculture, Abeokuta',
    shortName: 'FUNAAB',
    category: 'federal',
    state: 'Ogun',
    hasMedicalSchool: false
  },
  {
    id: 'mouau',
    name: 'Michael Okpara University of Agriculture, Umudike',
    shortName: 'MOUAU',
    category: 'federal',
    state: 'Abia',
    hasMedicalSchool: false
  },
  {
    id: 'uam',
    name: 'Joseph Sarwuan Tarka University, Makurdi',
    shortName: 'JOSTUM',
    category: 'federal',
    state: 'Benue',
    hasMedicalSchool: false
  },
  {
    id: 'fuwukari',
    name: 'Federal University, Wukari',
    shortName: 'FUWUKARI',
    category: 'federal',
    state: 'Taraba',
    hasMedicalSchool: true
  },
  {
    id: 'fubk',
    name: 'Federal University, Birnin Kebbi',
    shortName: 'FUBK',
    category: 'federal',
    state: 'Kebbi',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences'
  },
  {
    id: 'fugus',
    name: 'Federal University, Gusau',
    shortName: 'FUGUS',
    category: 'federal',
    state: 'Zamfara',
    hasMedicalSchool: false
  },
  {
    id: 'fukashere',
    name: 'Federal University, Kashere',
    shortName: 'FUKASHERE',
    category: 'federal',
    state: 'Gombe',
    hasMedicalSchool: false
  },
  {
    id: 'fudma',
    name: 'Federal University, Dutsin-Ma',
    shortName: 'FUDMA',
    category: 'federal',
    state: 'Katsina',
    hasMedicalSchool: false
  },
  {
    id: 'fuga',
    name: 'Federal University, Gashua',
    shortName: 'FUGA',
    category: 'federal',
    state: 'Yobe',
    hasMedicalSchool: false
  },
  {
    id: 'nda',
    name: 'Nigerian Defence Academy, Kaduna',
    shortName: 'NDA',
    category: 'federal',
    state: 'Kaduna',
    hasMedicalSchool: false
  },

  // ==========================================
  // STATE UNIVERSITIES (NIGERIA)
  // ==========================================
  {
    id: 'lasu',
    name: 'Lagos State University, Ojo / Ikeja',
    shortName: 'LASU / LASUCOM',
    category: 'state',
    state: 'Lagos',
    hasMedicalSchool: true,
    medicalCollegeName: 'Lagos State University College of Medicine (LASUCOM / LASUTH)'
  },
  {
    id: 'oou',
    name: 'Olabisi Onabanjo University, Ago-Iwoye / Sagamu',
    shortName: 'OOU',
    category: 'state',
    state: 'Ogun',
    hasMedicalSchool: true,
    medicalCollegeName: 'Obafemi Awolowo College of Health Sciences, OOU (OOUTH Sagamu)'
  },
  {
    id: 'lautech',
    name: 'Ladoke Akintola University of Technology, Ogbomoso',
    shortName: 'LAUTECH',
    category: 'state',
    state: 'Oyo',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences, LAUTECH (LAUTECH TH)'
  },
  {
    id: 'delsu',
    name: 'Delta State University, Abraka',
    shortName: 'DELSU',
    category: 'state',
    state: 'Delta',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences, DELSU (DELSUTH Oghara)'
  },
  {
    id: 'eksu',
    name: 'Ekiti State University, Ado-Ekiti',
    shortName: 'EKSU',
    category: 'state',
    state: 'Ekiti',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine, EKSU (EKSUTH)'
  },
  {
    id: 'aau',
    name: 'Ambrose Alli University, Ekpoma',
    shortName: 'AAU',
    category: 'state',
    state: 'Edo',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine, AAU (ISTH Irrua)'
  },
  {
    id: 'coou',
    name: 'Chukwuemeka Odumegwu Ojukwu University, Uli / Awka',
    shortName: 'COOU',
    category: 'state',
    state: 'Anambra',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine, COOU (COOUTH Amaku Awka)'
  },
  {
    id: 'absu',
    name: 'Abia State University, Uturu',
    shortName: 'ABSU',
    category: 'state',
    state: 'Abia',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine & Health Sciences, ABSU (ABSUTH Aba)'
  },
  {
    id: 'ebsu',
    name: 'Ebonyi State University, Abakaliki',
    shortName: 'EBSU',
    category: 'state',
    state: 'Ebonyi',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences, EBSU (AE-FUTHA)'
  },
  {
    id: 'rsu',
    name: 'Rivers State University, Port Harcourt',
    shortName: 'RSU',
    category: 'state',
    state: 'Rivers',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medical Sciences, RSU (RSUTH)'
  },
  {
    id: 'esut',
    name: 'Enugu State University of Science and Technology',
    shortName: 'ESUT',
    category: 'state',
    state: 'Enugu',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine, ESUT (ESUTTH Parklane)'
  },
  {
    id: 'bsu',
    name: 'Benue State University, Makurdi',
    shortName: 'BSU',
    category: 'state',
    state: 'Benue',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences, BSU (BSUTH)'
  },
  {
    id: 'imsu',
    name: 'Imo State University, Owerri',
    shortName: 'IMSU',
    category: 'state',
    state: 'Imo',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine, IMSU (IMSUTH Orlu)'
  },
  {
    id: 'kasu',
    name: 'Kaduna State University',
    shortName: 'KASU',
    category: 'state',
    state: 'Kaduna',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine, KASU (Barau Dikko TH)'
  },
  {
    id: 'ndu',
    name: 'Niger Delta University, Wilberforce Island',
    shortName: 'NDU',
    category: 'state',
    state: 'Bayelsa',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences, NDU (NDUTH Okolobiri)'
  },
  {
    id: 'uniosun',
    name: 'Osun State University, Osogbo',
    shortName: 'UNIOSUN',
    category: 'state',
    state: 'Osun',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences, UNIOSUN (UNIOSUN TH)'
  },
  {
    id: 'edsu',
    name: 'Edo State University, Uzairue',
    shortName: 'EDSU',
    category: 'state',
    state: 'Edo',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medical Sciences, EDSU'
  },
  {
    id: 'gsu',
    name: 'Gombe State University',
    shortName: 'GSU',
    category: 'state',
    state: 'Gombe',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medical Sciences, GSU'
  },
  {
    id: 'umyu',
    name: 'Umaru Musa Yar\'adua University, Katsina',
    shortName: 'UMYU',
    category: 'state',
    state: 'Katsina',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences'
  },
  {
    id: 'kwasu',
    name: 'Kwara State University, Malete',
    shortName: 'KWASU',
    category: 'state',
    state: 'Kwara',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Basic Medical Sciences'
  },
  {
    id: 'nsuk',
    name: 'Nasarawa State University, Keffi',
    shortName: 'NSUK',
    category: 'state',
    state: 'Nasarawa',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medical Sciences'
  },
  {
    id: 'aaua',
    name: 'Adekunle Ajasin University, Akungba-Akoko',
    shortName: 'AAUA',
    category: 'state',
    state: 'Ondo',
    hasMedicalSchool: false
  },
  {
    id: 'oaustech',
    name: 'Olusegun Agagu University of Science and Technology, Okitipupa',
    shortName: 'OAUSTECH',
    category: 'state',
    state: 'Ondo',
    hasMedicalSchool: false
  },
  {
    id: 'unimed',
    name: 'University of Medical Sciences, Ondo City',
    shortName: 'UNIMED',
    category: 'state',
    state: 'Ondo',
    hasMedicalSchool: true,
    medicalCollegeName: 'Faculty of Clinical Sciences, UNIMED'
  },
  {
    id: 'plasu',
    name: 'Plateau State University, Bokkos',
    shortName: 'PLASU',
    category: 'state',
    state: 'Plateau',
    hasMedicalSchool: false
  },
  {
    id: 'tsu',
    name: 'Taraba State University, Jalingo',
    shortName: 'TSU',
    category: 'state',
    state: 'Taraba',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences'
  },
  {
    id: 'ysu',
    name: 'Yobe State University, Damaturu',
    shortName: 'YSU',
    category: 'state',
    state: 'Yobe',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medical Sciences'
  },
  {
    id: 'basug',
    name: 'Bauchi State University, Gadau',
    shortName: 'BASUG',
    category: 'state',
    state: 'Bauchi',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medical Sciences'
  },
  {
    id: 'ssu',
    name: 'Sokoto State University',
    shortName: 'SSU',
    category: 'state',
    state: 'Sokoto',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences'
  },
  {
    id: 'ksusta',
    name: 'Kebbi State University of Science and Technology, Aliero',
    shortName: 'KSUSTA',
    category: 'state',
    state: 'Kebbi',
    hasMedicalSchool: false
  },
  {
    id: 'paau',
    name: 'Prince Abubakar Audu University (formerly KSU), Anyigba',
    shortName: 'PAAU',
    category: 'state',
    state: 'Kogi',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences'
  },
  {
    id: 'custech',
    name: 'Confluence University of Science and Technology, Osara',
    shortName: 'CUSTECH',
    category: 'state',
    state: 'Kogi',
    hasMedicalSchool: false
  },
  {
    id: 'tech-u',
    name: 'First Technical University, Ibadan',
    shortName: 'Tech-U',
    category: 'state',
    state: 'Oyo',
    hasMedicalSchool: false
  },

  // ==========================================
  // PRIVATE UNIVERSITIES (NIGERIA)
  // ==========================================
  {
    id: 'babcock',
    name: 'Babcock University, Ilishan-Remo',
    shortName: 'Babcock',
    category: 'private',
    state: 'Ogun',
    hasMedicalSchool: true,
    medicalCollegeName: 'Benjamin Carson College of Health & Medical Sciences (BUTH)'
  },
  {
    id: 'abuad',
    name: 'Afe Babalola University, Ado-Ekiti',
    shortName: 'ABUAD',
    category: 'private',
    state: 'Ekiti',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine and Health Sciences (ABUAD Multi-System Hospital)'
  },
  {
    id: 'bowen',
    name: 'Bowen University, Iwo',
    shortName: 'Bowen',
    category: 'private',
    state: 'Osun',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences, Bowen (BUTH Ogbomoso)'
  },
  {
    id: 'madonna',
    name: 'Madonna University, Elele',
    shortName: 'Madonna',
    category: 'private',
    state: 'Rivers',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine, Madonna (MUTH Elele)'
  },
  {
    id: 'bingham',
    name: 'Bingham University, Karu',
    shortName: 'Bingham',
    category: 'private',
    state: 'Nasarawa',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine and Allied Health Sciences (BHUTH Jos)'
  },
  {
    id: 'nile',
    name: 'Nile University of Nigeria, Abuja',
    shortName: 'Nile',
    category: 'private',
    state: 'FCT Abuja',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences, Nile University (Nizamiye Hospital)'
  },
  {
    id: 'igbinedion',
    name: 'Igbinedion University, Okada',
    shortName: 'IUO',
    category: 'private',
    state: 'Edo',
    hasMedicalSchool: true,
    medicalCollegeName: 'Igbinedion College of Health Sciences (IUOTH)'
  },
  {
    id: 'pamo',
    name: 'PAMO University of Medical Sciences, Port Harcourt',
    shortName: 'PAMO',
    category: 'private',
    state: 'Rivers',
    hasMedicalSchool: true,
    medicalCollegeName: 'Faculty of Clinical Sciences'
  },
  {
    id: 'ekounimed',
    name: 'Eko University of Medicine and Health Sciences, Ijanikin',
    shortName: 'EKOUNIMED',
    category: 'private',
    state: 'Lagos',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine'
  },
  {
    id: 'covenant',
    name: 'Covenant University, Ota',
    shortName: 'Covenant',
    category: 'private',
    state: 'Ogun',
    hasMedicalSchool: false
  },
  {
    id: 'redeemers',
    name: 'Redeemer\'s University, Ede',
    shortName: 'RUN',
    category: 'private',
    state: 'Osun',
    hasMedicalSchool: true,
    medicalCollegeName: 'Faculty of Basic Medical Sciences'
  },
  {
    id: 'lead-city',
    name: 'Lead City University, Ibadan',
    shortName: 'LCU',
    category: 'private',
    state: 'Oyo',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine'
  },
  {
    id: 'baze',
    name: 'Baze University, Abuja',
    shortName: 'Baze',
    category: 'private',
    state: 'FCT Abuja',
    hasMedicalSchool: true,
    medicalCollegeName: 'Faculty of Clinical Sciences (Baze University Hospital)'
  },
  {
    id: 'adeleke',
    name: 'Adeleke University, Ede',
    shortName: 'Adeleke',
    category: 'private',
    state: 'Osun',
    hasMedicalSchool: true,
    medicalCollegeName: 'Faculty of Basic Medical Sciences'
  },
  {
    id: 'elizade',
    name: 'Elizade University, Ilara-Mokin',
    shortName: 'Elizade',
    category: 'private',
    state: 'Ondo',
    hasMedicalSchool: true,
    medicalCollegeName: 'Faculty of Basic Medical Sciences'
  },
  {
    id: 'achievers',
    name: 'Achievers University, Owo',
    shortName: 'Achievers',
    category: 'private',
    state: 'Ondo',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health Sciences'
  },
  {
    id: 'al-hikmah',
    name: 'Al-Hikmah University, Ilorin',
    shortName: 'Al-Hikmah',
    category: 'private',
    state: 'Kwara',
    hasMedicalSchool: true,
    medicalCollegeName: 'Faculty of Health Sciences'
  },
  {
    id: 'ajayi-crowther',
    name: 'Ajayi Crowther University, Oyo',
    shortName: 'ACU',
    category: 'private',
    state: 'Oyo',
    hasMedicalSchool: true,
    medicalCollegeName: 'Faculty of Basic Medical Sciences'
  },
  {
    id: 'godfrey-okoye',
    name: 'Godfrey Okoye University, Enugu',
    shortName: 'GOUNI',
    category: 'private',
    state: 'Enugu',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Medicine'
  },
  {
    id: 'veritas',
    name: 'Veritas University, Abuja',
    shortName: 'Veritas',
    category: 'private',
    state: 'FCT Abuja',
    hasMedicalSchool: true,
    medicalCollegeName: 'Faculty of Health Sciences'
  },
  {
    id: 'caleb',
    name: 'Caleb University, Imota',
    shortName: 'Caleb',
    category: 'private',
    state: 'Lagos',
    hasMedicalSchool: false
  },
  {
    id: 'landmark',
    name: 'Landmark University, Omu-Aran',
    shortName: 'Landmark',
    category: 'private',
    state: 'Kwara',
    hasMedicalSchool: false
  },
  {
    id: 'pau',
    name: 'Pan-Atlantic University, Lagos',
    shortName: 'PAU',
    category: 'private',
    state: 'Lagos',
    hasMedicalSchool: false
  },
  {
    id: 'aun',
    name: 'American University of Nigeria, Yola',
    shortName: 'AUN',
    category: 'private',
    state: 'Adamawa',
    hasMedicalSchool: false
  },
  {
    id: 'koladaisi',
    name: 'Koladaisi University, Ibadan',
    shortName: 'KDU',
    category: 'private',
    state: 'Oyo',
    hasMedicalSchool: false
  },
  {
    id: 'precious-cornerstone',
    name: 'Precious Cornerstone University, Ibadan',
    shortName: 'PCU',
    category: 'private',
    state: 'Oyo',
    hasMedicalSchool: false
  },
  {
    id: 'bells',
    name: 'Bells University of Technology, Ota',
    shortName: 'Bells',
    category: 'private',
    state: 'Ogun',
    hasMedicalSchool: false
  },
  {
    id: 'mountain-top',
    name: 'Mountain Top University, Makogi Oba',
    shortName: 'MTU',
    category: 'private',
    state: 'Ogun',
    hasMedicalSchool: false
  },
  {
    id: 'anchor',
    name: 'Anchor University, Ayobo',
    shortName: 'AUL',
    category: 'private',
    state: 'Lagos',
    hasMedicalSchool: false
  },
  {
    id: 'topfaith',
    name: 'Topfaith University, Mkpatak',
    shortName: 'Topfaith',
    category: 'private',
    state: 'Akwa Ibom',
    hasMedicalSchool: false
  },
  {
    id: 'wigwe',
    name: 'Wigwe University, Isiokpo',
    shortName: 'Wigwe',
    category: 'private',
    state: 'Rivers',
    hasMedicalSchool: true,
    medicalCollegeName: 'College of Health & Life Sciences'
  }
];

export const POPULAR_NIGERIAN_MED_SCHOOLS = [
  'University of Ibadan - College of Medicine',
  'Obafemi Awolowo University (OAU), Ile-Ife',
  'University of Lagos (UNILAG) - CMUL',
  'Ahmadu Bello University (ABU), Zaria',
  'University of Nigeria, Nsukka / Enugu (UNN)',
  'University of Benin (UNIBEN)',
  'University of Ilorin (UNILORIN)',
  'Lagos State University College of Medicine (LASUCOM)',
  'Babcock University - Benjamin Carson College of Medicine',
  'Afe Babalola University (ABUAD) College of Medicine',
  'Bowen University College of Health Sciences',
  'Nnamdi Azikiwe University (UNIZIK) College of Health Sciences',
  'Bayero University, Kano (BUK)',
  'University of Port Harcourt (UNIPORT)',
  'University of Calabar (UNICAL)',
  'University of Jos (UNIJOS)',
  'Nile University of Nigeria College of Health Sciences',
  'Olabisi Onabanjo University (OOU / OSUTH)',
  'Ladoke Akintola University of Technology (LAUTECH)',
  'Delta State University (DELSU Abraka)',
  'Usmanu Danfodiyo University, Sokoto (UDUS)'
];
