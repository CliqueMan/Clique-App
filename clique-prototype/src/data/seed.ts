import { PROFILES as P, EVENT_HEROES as EH, BLOC_BANNERS as BB, INTEREST_HERO } from './images';
import type { UserProfile, FreeAgent, CliqEvent, DiscoverEvent, Story, Bloc, DiscoverBloc, Friend, BlocEvent } from './types';

export const C = {
  bg:'#111113', sf:'#1c1c1f', cd:'#242428', bd:'#333338', ac:'#34d399', ad:'#34d39918', am:'#34d39940',
  rd:'#ef4444', or:'#f97316', yl:'#eab308', tx:'#f0f0f2', ts:'#a0a0a8', td:'#5a5a64',
  g1:'linear-gradient(135deg,#1a3d2e,#0d1f17)', g2:'linear-gradient(135deg,#2d1a3d,#170d1f)',
  g3:'linear-gradient(135deg,#1a2d3d,#0d171f)', g4:'linear-gradient(135deg,#3d2d1a,#1f170d)',
} as const;

export const CURRENT_USER: UserProfile = {
  id:1, name:'Joey Freshwater', photo:P.joey, age:19, gender:'Male', city:'Beach City',
  bio:'BSU Chemistry Student. Volleyball champ. Tennis and golf on weekends. See you on the field, gentleman.',
  skillLevel:'Casual', eventsAttended:24, noShows:0, trophyCount:1, blocsCount:4,
  accolades:['Athletic(7)','Honest(6)','Prompt(4)','Chill(3)','Great Player(2)'],
  interests:[
    {name:'Tennis',icon:'🎾',level:3,eventsPlayed:14},{name:'Volleyball',icon:'🏐',level:4,eventsPlayed:7},
    {name:'Golf',icon:'⛳',level:2,eventsPlayed:3},{name:'Spikeball',icon:'🔴',level:2,eventsPlayed:2},
  ],
  trophies:[{name:'Superstar',event:'Golf Event',awardedBy:'Yuri Gagarin',date:'Jan 2024'}],
  freeAgency:{interest:'Sand Volleyball',icon:'🏐',blocsListed:2,mission:'Looking for competitive 4v4 or 6v6 sand volleyball games.'},
};

export const FRIENDS: Friend[] = [
  {id:2,name:'Lisa Smith',photo:P.lisa,totalEvents:8,level:3,accolades:['Great Player','Honest']},
  {id:3,name:'Ron Mexico',photo:P.ron,totalEvents:5,level:2,accolades:['Hilarious','Easygoing']},
  {id:5,name:'Ben Greene',photo:P.ben,totalEvents:3,level:2,accolades:['Prompt','Professional']},
  {id:6,name:'Luna Helz',photo:P.luna,totalEvents:0,level:1},
  {id:7,name:'Kevin Power',photo:P.kevin,totalEvents:6,level:3,accolades:['Athletic','Prompt']},
  {id:8,name:'Elliot Harris',photo:P.elliot,totalEvents:2,level:1,accolades:['Honest']},
  {id:14,name:'Norman B.',photo:P.norman,totalEvents:37,level:4,accolades:['Athletic','Hilarious','Prompt'],suggested:true},
  {id:15,name:'Patty Mayo',photo:P.patty,totalEvents:7,level:3,accolades:['Great Player','Athletic'],suggested:true},
  {id:9,name:'Lewis Stew',photo:P.lewis,totalEvents:4,level:2,accolades:['Chill']},
  {id:16,name:'Gustav SA',photo:P.gustav,totalEvents:1,level:1},
];

export const FREE_AGENTS: FreeAgent[] = [
  {id:10,name:'Carlos Danger',photo:P.carlos,age:20,gender:'Male',skillLevel:'Competitive',eventsAttended:17,noShows:0,trophyCount:2,interest:'Tennis',accolades:['Athletic(7)','Chill(3)','Prompt(4)','Great Player(2)'],blocIds:[1],mission:'Love playing doubles tennis, always looking for a match!'},
  {id:11,name:'Jill Martinez',photo:P.jill,age:22,gender:'Female',skillLevel:'Casual',eventsAttended:8,noShows:0,trophyCount:0,interest:'Volleyball',accolades:['Honest(6)','Easygoing(3)','Prompt(2)'],blocIds:[1,3],mission:'New to Dallas, looking for tennis and volleyball partners.'},
  {id:17,name:'Monica Chen',photo:P.monica,age:21,gender:'Female',skillLevel:'Competitive',eventsAttended:22,noShows:0,trophyCount:4,interest:'Tennis',accolades:['Athletic(9)','Professional(5)','Prompt(8)'],blocIds:[1,2],mission:'Former college player looking for competitive matches.'},
  {id:104,name:'David Park',photo:P.david,age:21,gender:'Male',skillLevel:'Casual',eventsAttended:6,noShows:0,trophyCount:1,interest:'Board Games',accolades:['Chill(4)','Honest(3)','Easygoing(2)'],blocIds:[4],mission:'Board game enthusiast. Love Catan and anything strategic!'},
  {id:18,name:'Paul Jenkins',photo:P.paul,age:26,gender:'Male',skillLevel:'Casual',eventsAttended:11,noShows:0,trophyCount:1,interest:'Golf',accolades:['Hilarious(8)','Chill(6)','Easygoing(4)'],blocIds:[2,3],mission:'Weekend warrior. Tennis, golf, anything outdoors.'},
  {id:19,name:'Ted Roberts',photo:P.ted,age:24,gender:'Male',skillLevel:'Beginner',eventsAttended:3,noShows:1,trophyCount:0,interest:'Tennis',accolades:['Chill(2)','Prompt(1)'],blocIds:[3],mission:'Just picked up tennis a few months ago.'},
];

const att = (id:number,name:string,photo:string,status:'attending'|'declined'|'pending') => ({id,name,photo,status});

export const EVENTS: CliqEvent[] = [
  {id:5,interest:'Volleyball',title:'Sand Volleyball',heroImage:EH.volleyball,mission:'5v5 sand volleyball at BSU courts! All levels welcome but come ready to compete. Bringing a cooler — BYOB after.',plannerName:'Joey Freshwater',plannerPhoto:P.joey,plannerId:1,location:'BSU Sand Volleyball Courts',dateLabel:'Today 7pm',totalSpots:10,filledSpots:9,visibility:'public',timeLeft:'4h left',gradient:C.g3,isOwnEvent:true,isPast:false,freeAgentCount:3,blocIds:[1,2,3,4],joinByTime:'6:30pm',noFaultDrop:'2h before',adCutoff:'3h before',lastMessage:{name:'Ron Mexico',photo:P.ron,text:'Bringing the cooler, see everyone at 7!'},
    clique:[att(2,'Lisa Smith',P.lisa,'attending'),att(3,'Ron Mexico',P.ron,'attending'),att(7,'Kevin Power',P.kevin,'attending'),att(14,'Norman B.',P.norman,'attending'),att(15,'Patty Mayo',P.patty,'attending')],
    bench:[att(5,'Ben Greene',P.ben,'declined'),att(6,'Luna Helz',P.luna,'pending'),att(8,'Elliot Harris',P.elliot,'declined'),att(9,'Lewis Stew',P.lewis,'pending'),att(16,'Gustav SA',P.gustav,'pending')],
    freeAgents:[FREE_AGENTS[0],FREE_AGENTS[1],FREE_AGENTS[2]]},
  {id:1,interest:'Tennis',title:'Doubles Tennis',heroImage:EH.tennis,mission:'Doubles Tennis and my GF Becky is coming! Looking for one more. Casual level, just here to have fun.',plannerName:'Joey Freshwater',plannerPhoto:P.joey,plannerId:1,location:'Tennis Courts by Rec Center',dateLabel:'Tomorrow 4pm',totalSpots:4,filledSpots:3,visibility:'private',timeLeft:'22h left',gradient:C.g1,isOwnEvent:true,isPast:false,freeAgentCount:0,blocIds:[],joinByTime:'3pm',noFaultDrop:'N/A',adCutoff:'N/A',lastMessage:{name:'Lisa Smith',photo:P.lisa,text:"Can't wait! Should I bring extra balls?"},
    clique:[att(2,'Lisa Smith',P.lisa,'attending'),att(3,'Ron Mexico',P.ron,'attending')],
    bench:[att(7,'Kevin Power',P.kevin,'pending'),att(5,'Ben Greene',P.ben,'declined'),att(6,'Luna Helz',P.luna,'pending'),att(14,'Norman B.',P.norman,'declined')],freeAgents:[]},
  {id:3,interest:'Spikeball',title:'Quad Spikeball',heroImage:EH.spikeball,mission:'Spikeball at the quad! First come first served, fast rounds.',plannerName:'Norman B.',plannerPhoto:P.norman,plannerId:14,location:'BSU Campus Quad',dateLabel:'Apr 7 1pm',totalSpots:4,filledSpots:4,visibility:'public',timeLeft:'2d left',gradient:C.g1,isOwnEvent:false,isPast:false,freeAgentCount:1,blocIds:[1],joinByTime:'12:30pm',noFaultDrop:'1h before',adCutoff:'6h before',
    clique:[att(3,'Ron Mexico',P.ron,'attending'),att(7,'Kevin Power',P.kevin,'attending')],
    bench:[att(15,'Patty Mayo',P.patty,'declined'),att(9,'Lewis Stew',P.lewis,'pending')],
    freeAgents:[{...FREE_AGENTS[0],id:1,name:'Joey Freshwater',photo:P.joey,interest:'Spikeball',mission:'New to spikeball!',isSelf:true}]},
  {id:2,interest:'Board Games',title:'Catan Night',heroImage:EH.boardGames,mission:'Settlers of Catan at my place. Bring snacks and your best trade face!',plannerName:'Norman B.',plannerPhoto:P.norman,plannerId:14,location:"Norman's Dorm 214",dateLabel:'Apr 7 8pm',totalSpots:6,filledSpots:4,visibility:'private',timeLeft:'3d left',gradient:C.g2,isOwnEvent:false,isPast:false,freeAgentCount:1,blocIds:[],
    clique:[att(3,'Ron Mexico',P.ron,'attending'),att(7,'Kevin Power',P.kevin,'attending')],
    bench:[att(1,'Joey Freshwater',P.joey,'pending'),att(2,'Lisa Smith',P.lisa,'declined'),att(9,'Lewis Stew',P.lewis,'pending'),att(15,'Patty Mayo',P.patty,'pending'),att(16,'Gustav SA',P.gustav,'declined')],
    freeAgents:[FREE_AGENTS[3]]},
  {id:4,interest:'Golf',title:'Twilight 9 Holes',heroImage:EH.golf,mission:'Quick 9 holes after work. Twilight rates, cart included.',plannerName:'Ben Greene',plannerPhoto:P.ben,plannerId:5,location:'Municipal Golf Course',dateLabel:'Apr 8 5pm',totalSpots:4,filledSpots:2,visibility:'private',timeLeft:'4d left',gradient:C.g4,isOwnEvent:false,isPast:false,freeAgentCount:0,blocIds:[],
    clique:[att(8,'Elliot Harris',P.elliot,'attending')],bench:[att(1,'Joey Freshwater',P.joey,'pending'),att(16,'Gustav SA',P.gustav,'pending')],freeAgents:[]},
  {id:6,interest:'Tennis',title:'Morning Rally Session',heroImage:EH.tennis,mission:'Early morning tennis before class. Working on serves and returns.',plannerName:'Kevin Power',plannerPhoto:P.kevin,plannerId:7,location:'BSU Tennis Courts',dateLabel:'Apr 9 7am',totalSpots:4,filledSpots:2,visibility:'private',timeLeft:'5d left',gradient:C.g1,isOwnEvent:false,isPast:false,freeAgentCount:0,blocIds:[],
    clique:[att(2,'Lisa Smith',P.lisa,'attending')],bench:[att(1,'Joey Freshwater',P.joey,'pending')],freeAgents:[]},
  {id:7,interest:'Basketball',title:'3v3 Half Court',heroImage:EH.basketball,mission:'Half court 3v3 at outdoor courts. Winners stay on. No hard fouls.',plannerName:'Ron Mexico',plannerPhoto:P.ron,plannerId:3,location:'BSU Outdoor Courts',dateLabel:'Apr 10 6pm',totalSpots:6,filledSpots:3,visibility:'public',timeLeft:'6d left',gradient:C.g2,isOwnEvent:false,isPast:false,freeAgentCount:2,blocIds:[1],
    clique:[att(7,'Kevin Power',P.kevin,'attending'),att(14,'Norman B.',P.norman,'attending')],bench:[att(1,'Joey Freshwater',P.joey,'pending')],freeAgents:[]},
];

export const PAST_EVENTS: CliqEvent[] = [
  {id:90,interest:'Spikeball',title:"Norman's Spikeball #37",heroImage:EH.spikeball,mission:'Great session! Ron had the play of the day.',plannerName:'Norman B.',plannerPhoto:P.norman,plannerId:14,location:'BSU Campus Quad',dateLabel:'Yesterday 1pm',totalSpots:4,filledSpots:4,visibility:'private',timeLeft:'Completed',gradient:C.g1,isOwnEvent:false,isPast:true,freeAgentCount:0,blocIds:[],clique:[],bench:[],freeAgents:[]},
  {id:91,interest:'Tennis',title:'Singles Practice',heroImage:EH.tennis,mission:'Casual singles rallying. Worked on serves.',plannerName:'Joey Freshwater',plannerPhoto:P.joey,plannerId:1,location:'Tennis Courts by Rec Center',dateLabel:'Mar 25 4pm',totalSpots:2,filledSpots:2,visibility:'private',timeLeft:'Completed',gradient:C.g4,isOwnEvent:true,isPast:true,freeAgentCount:0,blocIds:[],clique:[],bench:[],freeAgents:[]},
  {id:92,interest:'Golf',title:'Weekend 9 Holes',heroImage:EH.golf,mission:'Quick twilight round. Ron shot a 42!',plannerName:'Ron Mexico',plannerPhoto:P.ron,plannerId:3,location:'Municipal Golf Course',dateLabel:'Mar 23 5pm',totalSpots:4,filledSpots:4,visibility:'public',timeLeft:'Completed',gradient:C.g4,isOwnEvent:false,isPast:true,freeAgentCount:0,blocIds:[],clique:[],bench:[],freeAgents:[]},
  {id:93,interest:'Volleyball',title:'Beach Day Volleyball',heroImage:EH.volleyball,mission:"Epic 6v6 session. Lisa's team dominated!",plannerName:'Joey Freshwater',plannerPhoto:P.joey,plannerId:1,location:'BSU Sand Courts',dateLabel:'Mar 20 3pm',totalSpots:12,filledSpots:12,visibility:'public',timeLeft:'Completed',gradient:C.g3,isOwnEvent:true,isPast:true,freeAgentCount:0,blocIds:[],clique:[],bench:[],freeAgents:[]},
];

export const STORIES: Story[] = [
  {type:'invite',id:'i1',unread:true,fromName:'Ron Mexico',fromPhoto:P.ron,eventInterest:'Volleyball',eventTimeLeft:'20h'},
  {type:'invite',id:'i2',unread:true,fromName:'Norman B.',fromPhoto:P.norman,eventInterest:'Spikeball',eventTimeLeft:'3h'},
  {type:'invite',id:'i3',unread:false,fromName:'Kevin Power',fromPhoto:P.kevin,eventInterest:'Tennis',eventTimeLeft:'4d'},
  {type:'bloc',id:'b1',unread:true,blocIcon:'🏫',blocName:'BSU Rec',eventCount:2},
  {type:'bloc',id:'b2',unread:true,blocIcon:'⛳',blocName:'Dallas CC',eventCount:1},
  {type:'bloc',id:'b3',unread:false,blocIcon:'⛪',blocName:'Ministry',eventCount:1},
];

const be = (ti:string,int:string,ms:string,pl:string,pp:string,dt:string,sp:number,fl:number,tl:string,gr:string): BlocEvent => ({title:ti,interest:int,mission:ms,plannerName:pl,plannerPhoto:pp,dateLabel:dt,totalSpots:sp,filledSpots:fl,timeLeft:tl,gradient:gr,heroImage:INTEREST_HERO[int]||EH.tennis});

export const BLOCS: Bloc[] = [
  {id:1,name:'BSU Rec Center',memberCount:142,icon:'🏫',type:'University',city:'Beach City',description:'Official Beach City State University Recreation Center community. All students welcome!',bannerImage:BB.bsuRec,ownerName:'BSU Athletics Dept',ownerPhoto:P.audie,isOwner:true,qrCode:'BSURC22',nations:['Tennis','Volleyball','Basketball','Spikeball','Running'],settings:{approval:'Auto-approve',visibility:'Public',posting:'Members only',notifications:true},
    members:[{id:1,name:'Joey Freshwater',photo:P.joey,role:'Owner',joined:'Jan 2024',eventsAttended:24,noShows:0,status:'active'},{id:10,name:'Carlos Danger',photo:P.carlos,role:'Member',joined:'Feb 2024',eventsAttended:17,noShows:0,status:'active'},{id:11,name:'Jill Martinez',photo:P.jill,role:'Member',joined:'Feb 2024',eventsAttended:8,noShows:0,status:'active'},{id:7,name:'Kevin Power',photo:P.kevin,role:'Moderator',joined:'Jan 2024',eventsAttended:12,noShows:1,status:'active'},{id:2,name:'Lisa Smith',photo:P.lisa,role:'Member',joined:'Mar 2024',eventsAttended:6,noShows:0,status:'active'},{id:3,name:'Ron Mexico',photo:P.ron,role:'Member',joined:'Mar 2024',eventsAttended:5,noShows:2,status:'warning'},{id:20,name:'Maria Santos',photo:P.maria,role:'Member',joined:'Jan 2024',eventsAttended:14,noShows:0,status:'active'},{id:21,name:'Darius Cole',photo:P.darius,role:'Moderator',joined:'Jan 2024',eventsAttended:31,noShows:0,status:'active'}],
    pendingRequests:[{id:101,name:'Sarah Chen',photo:P.sarahChen,requestedAt:'2 hours ago',message:"I'm a BSU student looking to play volleyball!"},{id:102,name:'Mike Johnson',photo:P.mikeJ,requestedAt:'1 day ago',message:'Would love to join the basketball games.'}],
    events:[be("Justin's Tennis Doubles",'Tennis','Casual doubles, looking for chill people.','Justin Linn',P.justin,'Apr 9 4pm',4,2,'5d',C.g1),be('Open Volleyball','Volleyball','Pick-up at gym. All skill levels!','Maria Santos',P.maria,'Apr 10 6pm',10,4,'6d',C.g3),be('5v5 Pickup Basketball','Basketball','5 on 5 at rec. Competitive but friendly.','Darius Cole',P.darius,'Tomorrow 8pm',10,6,'28h',C.g2)],
    freeAgents:[FREE_AGENTS[0],FREE_AGENTS[1]],leaderboard:[{name:'Audie Murphy',photo:P.audie,eventsAttended:24,freeAgentsRecruited:2},{name:'Yuri Gagarin',photo:P.yuri,eventsAttended:13,freeAgentsRecruited:6}]},
  {id:2,name:'Dallas Country Club',memberCount:89,icon:'⛳',type:'Private Club',city:'Dallas',description:'Members of Dallas Country Club. Must be a current member to join.',bannerImage:BB.dallasCC,ownerName:'Chip Gaines',ownerPhoto:P.chip,isOwner:false,qrCode:'DCC89',nations:['Tennis','Golf','Pickleball'],settings:{approval:'Request to join',visibility:'Public',posting:'Members only',notifications:true},members:[],pendingRequests:[],
    events:[be('Saturday Morning 18','Golf','Full 18 holes, 7:30 tee time.','Charles Webb',P.charles,'Saturday 7:30am',4,2,'3d',C.g4),be('Mixed Doubles','Tennis','Mixed doubles round robin.','Diana Ross',P.diana,'Sunday 2pm',8,5,'4d',C.g1)],
    freeAgents:[FREE_AGENTS[2],FREE_AGENTS[4]],leaderboard:[{name:'Charles Webb',photo:P.charles,eventsAttended:45,freeAgentsRecruited:0},{name:'Diana Ross',photo:P.diana,eventsAttended:28,freeAgentsRecruited:3}]},
  {id:3,name:'Uptown Apartments',memberCount:56,icon:'🏢',type:'Residential',city:'Dallas',description:'Residents of Uptown Apartment Complex. Get to know your neighbors!',bannerImage:BB.uptownApts,ownerName:'Uptown HOA',ownerPhoto:P.alex,isOwner:false,qrCode:'UPT56',nations:['Tennis','Running','Yoga','Board Games'],settings:{approval:'Auto-approve',visibility:'Public',posting:'Anyone',notifications:true},members:[],pendingRequests:[],
    events:[be('Morning Run Club','Running','5K around the neighborhood.','Alex Torres',P.alex,'Monday 6am',15,8,'5d',C.g3),be('Rooftop Sunset Yoga','Yoga','Gentle yoga on rooftop deck.','Nina Patel',P.nina,'Wednesday 6pm',8,6,'4d',C.g1)],
    freeAgents:[FREE_AGENTS[5]],leaderboard:[{name:'Alex Torres',photo:P.alex,eventsAttended:33,freeAgentsRecruited:1},{name:'Nina Patel',photo:P.nina,eventsAttended:18,freeAgentsRecruited:2}]},
  {id:4,name:'BSU Christian Ministry',memberCount:78,icon:'⛪',type:'Organization',city:'Beach City',description:'BSU Christian Ministry. Fellowship through community and activities.',bannerImage:BB.bsuMinistry,ownerName:'Pastor Mike',ownerPhoto:P.mike,isOwner:false,qrCode:'BSCM78',nations:['Volleyball','Spikeball','Board Games','Hiking'],settings:{approval:'Request to join',visibility:'Public',posting:'Members only',notifications:true},members:[],pendingRequests:[],
    events:[be('Saturday Trail Hike','Hiking','Easy-moderate trail, about 4 miles.','Rachel Kim',P.rachel,'Saturday 9am',12,4,'3d',C.g1),be('Game Night Fellowship','Board Games','Board games and snacks.','David Park',P.david,'Thursday 7pm',10,3,'2d',C.g2)],
    freeAgents:[FREE_AGENTS[3]],leaderboard:[{name:'Luke Chen',photo:P.luke,eventsAttended:19,freeAgentsRecruited:2},{name:'Rachel Kim',photo:P.rachel,eventsAttended:14,freeAgentsRecruited:1}]},
];

export const DISCOVER_EVENTS: DiscoverEvent[] = [
  {id:201,interest:'Basketball',title:'5v5 Pickup',heroImage:EH.basketball,mission:'Competitive but friendly. Full court games. All skill levels but expect to run!',plannerName:'Darius Cole',plannerPhoto:P.darius,dateLabel:'Tomorrow 8pm',totalSpots:10,filledSpots:6,location:'BSU Gym',blocName:'BSU Rec',gradient:C.g2,isHot:true,planner:{age:23,gender:'Male',skillLevel:'Competitive',eventsAttended:31,noShows:0,trophyCount:3,accolades:['Athletic(12)','Prompt(8)','Great Player(6)'],bio:'Former D3 basketball player. Weekly pickup games at BSU gym.'},mutualBlocs:['BSU Rec'],mutualFriends:[{name:'Kevin Power',photo:P.kevin}]},
  {id:202,interest:'Pickleball',title:'Pickleball Ladder',heroImage:EH.pickleball,mission:'Weekly DUPR-rated ladder play. We track ratings and match you.',plannerName:'Steve Chang',plannerPhoto:P.steve,dateLabel:'Friday 5pm',totalSpots:8,filledSpots:6,location:'Dallas CC',blocName:'Dallas CC',gradient:C.g1,isHot:true,planner:{age:34,gender:'Male',skillLevel:'Advanced',eventsAttended:45,noShows:1,trophyCount:5,accolades:['Professional(9)','Athletic(7)','Prompt(6)'],bio:'Certified pickleball instructor. 4.5 DUPR rating.'},mutualBlocs:['Dallas CC'],mutualFriends:[]},
  {id:203,interest:'Running',title:'Morning Run Club',heroImage:EH.running,mission:'5K around the neighborhood. Different pace groups for everyone!',plannerName:'Alex Torres',plannerPhoto:P.alex,dateLabel:'Monday 6am',totalSpots:15,filledSpots:8,location:'Uptown',blocName:'Uptown Apts',gradient:C.g3,isHot:false,planner:{age:28,gender:'Male',skillLevel:'Intermediate',eventsAttended:52,noShows:0,trophyCount:2,accolades:['Prompt(15)','Athletic(8)','Chill(6)'],bio:'Running enthusiast and community organizer.'},mutualBlocs:[],mutualFriends:[{name:'Lisa Smith',photo:P.lisa},{name:'Ron Mexico',photo:P.ron}]},
  {id:204,interest:'Hiking',title:'Saturday Trail Hike',heroImage:EH.hiking,mission:'Easy-moderate, 4 miles. Beautiful views. Beginners welcome!',plannerName:'Rachel Kim',plannerPhoto:P.rachel,dateLabel:'Saturday 9am',totalSpots:12,filledSpots:4,location:'Canyon Trail',blocName:'Ministry',gradient:C.g1,isHot:true,planner:{age:25,gender:'Female',skillLevel:'Casual',eventsAttended:18,noShows:0,trophyCount:1,accolades:['Honest(7)','Easygoing(5)','Chill(4)'],bio:'Love nature and meeting new people!'},mutualBlocs:['BSU Christian Ministry'],mutualFriends:[{name:'Norman B.',photo:P.norman}]},
  {id:205,interest:'Yoga',title:'Rooftop Sunset Yoga',heroImage:EH.yoga,mission:'Gentle yoga on rooftop deck. All levels welcome. Bring your own mat!',plannerName:'Nina Patel',plannerPhoto:P.nina,dateLabel:'Wed 6pm',totalSpots:8,filledSpots:6,location:'Uptown',blocName:'Uptown Apts',gradient:C.g2,isHot:false,planner:{age:29,gender:'Female',skillLevel:'Intermediate',eventsAttended:24,noShows:0,trophyCount:0,accolades:['Chill(10)','Professional(4)','Honest(3)'],bio:'Certified yoga instructor. Free community sessions!'},mutualBlocs:[],mutualFriends:[]},
  {id:206,interest:'Soccer',title:'Sunday Pickup Soccer',heroImage:EH.soccer,mission:'Casual 7v7 on the BSU intramural fields. All skill levels.',plannerName:'Marcus Williams',plannerPhoto:P.marcus,dateLabel:'Sunday 10am',totalSpots:14,filledSpots:9,location:'BSU Fields',blocName:'Deep Ellum Runners',gradient:C.g1,isHot:true,planner:{age:27,gender:'Male',skillLevel:'Intermediate',eventsAttended:38,noShows:0,trophyCount:2,accolades:['Athletic(11)','Easygoing(7)','Prompt(5)'],bio:'Community organizer. If it involves a ball and grass, count me in.'},mutualBlocs:[],mutualFriends:[{name:'Ron Mexico',photo:P.ron}]},
];

export const DISCOVER_BLOCS: DiscoverBloc[] = [
  {name:'SMU Tennis Club',memberCount:67,icon:'🎾',type:'University',city:'Dallas',description:"SMU's premier tennis community. Weekly mixers, ladder play, tournaments.",bannerImage:BB.smuTennis,ownerName:'SMU Athletics',ownerPhoto:P.charles,nations:['Tennis','Pickleball'],settings:{approval:'Auto-approve',visibility:'Public',posting:'Members only',notifications:true}},
  {name:'Deep Ellum Runners',memberCount:112,icon:'🏃',type:'Community',city:'Dallas',description:'Running group based in Deep Ellum. Morning and evening groups for all paces.',bannerImage:BB.deepEllum,ownerName:'Marcus Williams',ownerPhoto:P.marcus,nations:['Running','Hiking'],settings:{approval:'Auto-approve',visibility:'Public',posting:'Anyone',notifications:true}},
  {name:'Katy Trail Fitness',memberCount:156,icon:'🧘',type:'Community',city:'Dallas',description:'Fitness community along the Katy Trail. Yoga, running, and cycling meetups.',bannerImage:BB.katyTrail,ownerName:'Sarah Chen',ownerPhoto:P.sarah,nations:['Yoga','Running'],settings:{approval:'Request to join',visibility:'Public',posting:'Members only',notifications:true}},
];
