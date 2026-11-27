// Embedded common English dictionary (3,200+ core words + contractions + suffix rules)
// Designed for 0ms client-side word validation without external API calls.

const WORD_GROUPS = [
  // Core function words, pronouns, prepositions, conjunctions, auxiliaries, contractions
  `a about above across after again against all almost alone along already also although always am among an and another any anybody anyone anything anywhere are arent around as ask at away back be became because become becomes becoming been before began begin beginning behind being believe below beneath beside besides between beyond big both bring brought build built but by call came can cannot cant could couldnt did didnt do does doesnt doing done dont down during each early earth east easy eat either else end enough even ever every everybody everyone everything everywhere example except eye face fact fall family far feel felt few find fine first five for form found four from front full gave get give given go goes going gone good got great group grow had hadnt half hand happen happened hard has hasnt have havent having he head hear heard heart help her here hers herself high him himself his home hope hour house how however huge human hundred i id idea if ill im important in include including increase indeed inside instead into is isnt it its itself just keep kept kind knew know known land large last late later laugh lead learn least leave led left less let lets life light like likely line list little live lived living long look looked looking lose lost lot love loved low made main make makes making man many may maybe me mean meant men might mile mind mine minute miss money month more morning most mother move moved much must my myself name near nearly need needed needs never new next night no nobody none nor not nothing notice now number of off often oh old on once one only open or order other others our ours ourselves out outside over own page paper part pass past pay people perhaps person picture place plan play point possible power present problem program provide public pull push put question quick quickly quite quite race rain ran rather reach read ready real really reason receive record red remember report right river road rock room run running said same saw say says school sea second see seem seemed seems seen self send sense sent sentence set several shall she should shouldnt show showed shown side simple since six size sleep small so some somebody someone something sometimes soon sound south space speak special spell stand start state stay step still stood stop stopped story street strong study such suddenly summer sun sure system table take taken talk tell ten than thank that thats the their theirs them themselves then there therefore these they theyd theyll theyre theyve thing things think thinking third this those though thought three through time to today together told too took top toward towards town tree true try trying turn turned two under understand until up upon us use used using usually very visit voice wait walk walked want wanted was wasnt watch water way we wed well went were werent what whatever when where whether which while white who whoever whole whom whose why wide will willing win wind window wish with within without woman women wonder wont word words work worked working world would wouldnt write writing written wrong wrote year years yes yet you youd youll youre your yours yourself yourselves zero`,

  // A (common verbs, nouns, adjectives, adverbs)
  `abandon ability able aboard abroad absence absent absolute absolutely absorb abstract absurd abundance abuse academic academy accent accept acceptable acceptance access accessible accident accidental accidentally accommodate accompany accomplish accomplishment accord accordance according account accountable accountant accounting accuracy accurate accurately accuse accustomed achieve achievement acid acknowledge acquire acquisition across act acting action active actively activity actor actress actual actually adapt adaptation add added addition additional additionally address adequate adjust adjustment administer administration administrative administrator admire admission admit admitted adolescent adopt adoption adult advance advanced advantage adventure advertise advertisement advice advise adviser advocate aerial affair affect affection afford afraid african after afternoon afterward again against age agency agenda agent aggressive ago agree agreed agreement agricultural agriculture ahead aid aide aim air aircraft airline airport aisle alarm album alcohol alert alien align alignment alike alive all allege alleged alliance allocate allow allowance ally almost alone along alongside aloud already also alter alternative although altogether always amateur amazing ambition ambitious ambulance amend amendment american amid amidst among amount ample amuse amusement analysis analyst analyze ancestor anchor ancient and angel anger angle angry animal ankle anniversary announce announcement annual annually anonymous another answer ant anticipate anxiety anxious any anybody anyhow anymore anyone anything anyway anywhere apart apartment apologize apology app apparent apparently appeal appear appearance apple application apply appoint appointment appreciate appreciation approach appropriate approval approve approximately april arch architect architecture archive arctic area arena argue argument arise arm armed armor army around arrange arrangement array arrest arrival arrive arrow art article articulate artificial artist artistic as ash ashamed asian aside ask asleep aspect assault assemble assembly assert assess assessment asset assign assignment assist assistance assistant associate association assume assumption assure astonish athlete athletic atmosphere atom attach attachment attack attempt attend attention attitude attorney attract attraction attractive attribute auction audience audio audit august aunt author authority authorize auto automate automatic automatically autumn available avenue average avoid awake award aware awareness away awesome awful awhile awkward axis`,

  // B
  `baby bachelor back background backing backpack backwards bacon bad badge badly bag baggage bake baker bakery balance balcony bald ball ballet balloon ballot ban banana band bandage bang bank banker banking banner bar bare barely bargain bark barn barrel barrier base baseball basement basic basically basis basket basketball bat batch bath bathroom battery battle bay be beach beam bean bear beard beast beat beautiful beauty became because become bed bedroom bee beef been beer before beg began begin beginning behalf behave behavior behind being belief believe bell belly belong below belt bench bend beneath benefit bent berry beside besides best bet better between beyond bias bicycle bid big bike bill billion bin bind bio biography biological biology bird birth birthday biscuit bit bite bitter black blade blame blank blanket blast blaze bleed blend bless blessing blind blink block blog blond blonde blood bloody bloom blossom blow blue bluff blunt blur blush board boast boat body boil bold bolt bomb bond bone bonus book booking boom boost boot booth border bore bored boring born borrow boss both bother bottle bottom bounce bound boundary bow bowl box boxer boxing boy boyfriend brain brake branch brand brave bread break breakdown breakfast breakthrough breast breath breathe breathing breed breeze brew brick bride bridge brief briefly bright brilliant bring broad broadcast broke broken broker bronze brook broom brother brought brown browser bruise brush brutal bubble buck bucket bud budget buffer bug build builder building bulb bulk bull bullet bulletin bump bunch bundle burden bureau burn burst bury bus bush business businessman busy but butter butterfly button buy buyer buzz by bypass`,

  // C
  `cab cabin cabinet cable cafe cage cake calculate calculation calendar calf call calm camera camp campaign campus can canal cancel cancer candidate candle candy cane cannon cannot canvas canyon cap capable capacity cape capital captain capture car carbon card care career careful carefully careless cargo carpet carriage carrier carry cart cartoon carve case cash casino cast castle casual casually cat catalog catch category cater catholic cattle caught cause caution cautious cave cease ceiling celebrate celebration celebrity cell cemetery center central century ceramic cereal ceremony certain certainly chain chair chairman chalk challenge challenging chamber champion championship chance change changing channel chaos chaotic chapter character characteristic characterize charge charity charm chart charter chase chat cheap cheaply cheat check cheek cheer cheerful cheese chef chemical chemist chemistry chest chew chicken chief child childhood children chill chilly chin china chip chocolate choice choir choke choose chop chord chorus chose chosen christian christmas chronic chronicle chuck chunk church cigar cigarette cinema circle circuit circular circumstance cite citizen city civil civilian civilization claim clamp clan clap clarify clarity clash clasp class classic classical classification classify classroom clause claw clay clean cleaner clear clearly clerk clever click client cliff climate climb cling clinic clinical clip clock clone close closely closer closest closet cloth clothes clothing cloud cloudy club clue cluster coach coal coalition coast coastal coat code coffee cognitive coil coin coincidence cold collapse collar colleague collect collection collective collector college colonial colony color colorful column comb combat combination combine come comedy comfort comfortable coming command commander comment commentary commerce commercial commission commit commitment committee common commonly communicate communication community compact companion company comparable compare comparison compartment compel compete competence competent competition competitive competitor compile complain complaint complete completely completion complex complexity compliance complicate complicated component compose composer composite composition compound comprehensive comprise compromise computer conceal concede conceive concentrate concentration concept concern concerned concerning concert conclude conclusion concrete condemn condition conduct conference confess confession confidence confident confirm confirmation conflict confront confrontation confuse confused confusing confusion congress congressional connect connection conquer conscience conscious consciousness consensus consent consequence consequently conservation conservative consider considerable considerably consideration consist consistent consistently console consolidate constant constantly constitute constitution constitutional construct construction consult consultant consume consumer consumption contact contain container contemplate contemporary contend content contest context continent continue continued continuing continuous contract contrast contribute contribution control controversial controversy convenience convenient convention conventional conversation convert convey convince convinced convincing cook cookie cool cooperate cooperation coordinate cope copper copy copyright cord core corn corner corporate corporation correct correction correctly correlate correspond correspondence correspondent corridor corrupt corruption cost costly costume cottage cotton couch could couldnt council counsel counselor count counter counterpart countless country countryside county couple courage course court courtroom cousin cover coverage cow coward crack cradle craft crash crate crawl crazy cream create creation creative creativity creator creature credit creek creep crew cricket crime criminal crisis crisp criterion critic critical criticism critique crop cross crossing crowd crowded crown crucial crude cruel cruise crumb crush crust cry crystal cub cube cue cuisine cultivate cultural culture cup cupboard curb cure curiosity curious curl currency current currently curriculum curse curtain curve cushion custom customer cut cute cycle cylinder`,

  // D
  `dad daddy daily dairy dam damage damn damp dance dancer dancing danger dangerous dare dark darkness darling dart dash data database date daughter dawn day dead deadline deadly deal dealer dealing dean dear death debate debris debt debut decade decay deceive december decent decide decision deck declare decline decorate decoration decrease dedicate dedicated dedication deed deep deeply deer defeat defend defendant defense defensive deficit define definitely definition degree delay delegate delete deliberate deliberately delicate delicious delight delighted deliver delivery demand democracy democrat democratic demonstrate demonstration denial dense density dent dental deny depart department departure depend dependent depending deposit depress depressed depressing depression depth deputy derive describe description desert deserve design designer designate desire desk despair desperate desperately despite dessert destination destroy destruction detail detailed detect detective detector determine determined develop developer developing development device devil devise devote devoted diabetes diagnose diagnosis diagram dial dialect dialogue diamond diary dice dictate dictator dictionary did didnt die diet differ difference different differently difficult difficulty dig digest digital dignity dilemma dimension diminish dine dining dinner dip diplomat diplomatic direct direction directly director dirt dirty disability disabled disagree disagreement disappear disappoint disappointed disappointment disaster disc discard discipline disclose disclosure discount discourage discourse discover discovery discrete discriminate discrimination discuss discussion disease dish disk dismiss disorder dispatch dispense displace display dispute disrupt distance distant distinct distinction distinguish distort distract distribute distribution district disturb disturbing dive diverse diversity divide dividend divine division divorce dizzy do dock doctor doctrine document documentary dodge dog doll dollar dolphin domain domestic dominant dominate donate donation done donkey donor doom door doorway dose dot double doubt dough dove down download downstairs downtown downward dozen draft drag dragon drain drama dramatic dramatically drank draw drawer drawing drawn dread dream dress drew drift drill drink drinking drip drive driven driver driveway drop drought drove drown drug drum drunk dry dual duck due duke dull dumb dump dune duplicate durable duration during dust dusty duty dwarf dwell dwelling dye dynamic dynamics`,

  // E
  `each eager eagerly eagle ear earlier earliest early earn earnest earth earthquake ease easily east eastern easy eat eating echo ecological ecology economic economics economist economy edge edit edition editor educate education educational educator effect effective effectively efficiency efficient effort egg ego eight eighteen eighth eighty either elaborate elbow elder elderly elect election electric electrical electricity electronic electronics elegant element elementary elephant elevate elevator eleven eligible eliminate elite else elsewhere email embarrass embarrassed embarrassing embrace emerge emergency emotion emotional emphasis emphasize empire employ employee employer employment empty enable enact enclose encounter encourage encouraging end endless endorse endure enemy energy enforce enforcement engage engaged engagement engine engineer engineering enhance enjoy enjoyable enjoyment enormous enough enquire ensure enter enterprise entertain entertainment enthusiasm enthusiastic entire entirely entitle entity entrance entrepreneur entry envelope environment environmental envy epic episode equal equality equally equip equipment equivalent era erase erect error escape especially essay essence essential essentially establish establishment estate estimate eternal ethic ethical ethics ethnic europe european evaluate evaluation even evening event eventually ever every everybody everyday everyone everything everywhere evidence evident evidently evil evolve exact exactly exaggerate exam examination examine example exceed excellent except exception exceptional excess excessive exchange excite excited excitement exciting exclude excluding exclusive exclusively excuse execute execution executive exercise exhaust exhausted exhibit exhibition exist existence existing exit exotic expand expansion expect expectation expected expense expensive experience experienced experiment experimental expert expertise explain explanation explicit explicitly explode exploit exploration explore explosion export expose exposure express expression extend extension extensive extent external extra extract extraordinary extreme extremely eye eyebrow eyelash eyelid`,

  // F
  `fabric face facilitate facility fact factor factory faculty fade fail failure faint fair fairly faith faithful fake fall false fame familiar family famous fan fancy fantastic fantasy far fare farewell farm farmer farming fascinate fascinating fashion fast fasten fat fatal fate father fatigue fault favor favorable favorite fear fearful feasible feast feather feature february federal federation fee feed feedback feel feeling fell fellow female feminine fence ferry fertile festival fetch fever few fiber fiction field fierce fiercely fifteen fifth fifty fight fighter fighting figure file fill film filter final finally finance financial find finding fine finely finger finish finished finite fire firearm firm firmly first fiscal fish fisherman fishing fist fit fitness five fix fixed flag flame flash flashlight flat flavor flaw flawed flee fleet flesh flew flex flexible flight fling flip float flock flood floor flora flourish flow flower flu fluid flush flute fly foam focus fog fold folk follow following fond font food fool foolish foot football footage footprint for forbid force forecast forehead foreign foreigner forest forever forget forgive forgot forgotten fork form formal formally format formation former formerly formula forth forthcoming fortunate fortunately fortune forty forum forward fossil foster fought foul found foundation founder fountain four fourteen fourth fox fraction fragile fragment frame framework frank frankly fraud free freedom freely freeze french frequency frequent frequently fresh friction friday fridge friend friendly friendship fright frighten frightened frog from front frontier frost frown froze frozen fruit frustrate frustrated frustrating frustration fry fuel fulfill full fully fun function functional fund fundamental funding funeral funny fur furious furnace furnish furniture further furthermore fury fuse fusion future fuzzy`,

  // G
  `gadget gain galaxy gallery gallon gamble game gang gap garage garbage garden garlic garment gas gasoline gasp gate gather gathering gauge gave gay gaze gear geek gender gene general generally generate generation generous generously genetic genetics genius genre gentle gently genuine genuinely geography geometry gesture get ghost giant gift gifted giggle gill ginger girl girlfriend give given giver glad gladly glance glare glass glaze gleam glide glimpse glitter global globe gloom gloomy glorious glory gloss glossary glove glow glue go goal goat god goddess gold golden golf gone good goodbye goodness goods goose gorgeous gospel gossip got govern government governor grab grace graceful grade gradual gradually graduate graduation grain gram grammar grand grandchild granddaughter grandfather grandmother grandparent grant grape graph graphic grasp grass grateful gratitude grave gravel gravity gray graze grease great greater greatest greatly greed greedy green greet greeting grew grey grid grief grill grim grin grind grip groan grocery groom groove grope gross ground group grow growing growth guarantee guard guardian guess guest guidance guide guideline guilt guilty guitar gulf gullible gulp gum gun guru gust gut guy gym gymnasium`,

  // H
  `habit habitat hack hacker hail hair hairy half hall hallway halt ham hammer hamper hand handbook handful handle handsome hang happen happened happening happily happiness happy harbor hard hardly hardware harm harmful harmony harness harp harsh harvest has hasnt haste hastily hasty hat hatch hate hatred haul have havent hawk hay hazard he head headache headline headquarters heal health healthy heap hear heard hearing heart heat heater heaven heavily heavy hedge heel height heir helicopter hell hello helmet help helpful helpless hemisphere hen hence her herb herd here hereby heritage hero heroic hers herself hesitate hesitation hey hi hidden hide high highlight highly highway hike hill him himself hint hip hire his historian historic historical history hit hitch hive hobby hockey hold holder hole holiday hollow holly holy home homeland homeless homework honest honestly honesty honey honor honorable hood hoof hook hoop hop hope hopeful hopefully hopeless horizon horizontal horn horrible horribly horror horse hospital host hostage hostile hot hotel hound hour house household housing hover how however howl hub hug huge huh hull human humanity humble humor hundred hung hunger hungry hunt hunter hurdle hurl hurricane hurry hurt husband hush hut hybrid hygiene hypothesis`,

  // I
  `i ice icon id idea ideal ideally identical identification identify identity ideology idiom idiot idle ie if ignite ignore ill illegal illness illuminate illusion illustrate illustration image imagination imagine imitate immediate immediately immense immigrant immigration immune impact impair impart impatient implement implementation implication imply import importance important importantly impose impossible impress impressed impression impressive improve improvement impulse in incentive incident include included including income incorporate incorrect increase increased increasing increasingly incredible incredibly indeed independence independent index indian indicate indication indicator indifferent indigenous indirect individual individually indoor induce industrial industry inevitable inevitably infant infect infection infer inference inferior infinite inflation influence influential inform informal information infrastructure ingredient inhabit inhabitant inherent inherit initial initially initiate initiative inject injure injured injury ink inland inner innocent innovation innovative input inquire inquiry insect insert inside insight insist inspect inspection inspiration inspire install installation instance instant instantly instead instinct institute institution instruct instruction instructor instrument insufficient insult insurance intact integrate integration integrity intellect intellectual intelligence intelligent intend intense intensely intensity intensive intent intention interact interaction interest interested interesting interface interfere interference interior internal international internet interpret interpretation interrupt interval intervene intervention interview intimate into introduce introduction invade invasion invent invention invest investigate investigation investigator investment investor invisible invite involve involved involvement iron irony irrelevant irritate irritating is island isnt isolate isolated issue it item its itself ivory`,

  // J
  `jacket jail jam january jar jaw jazz jealous jealousy jeans jeep jelly jerk jersey jest jet jewel jewelry job jockey jog join joint joke jolly journal journalism journalist journey joy joyful judge judgment judicial jug juggle juice juicy july jump junction june jungle junior junk jury just justice justify`,

  // K
  `keen keep keeper kept kernel kettle key keyboard kick kid kidnap kidney kill killer killing kilogram kilometer kind kindly kindness king kingdom kiss kit kitchen kite kitten knee kneel knew knife knight knit knob knock knot know knowing knowledge known knuckle`,

  // L
  `lab label labor laboratory lace lack ladder ladies lady lag lake lamb lame lamp land landing landlord landmark landscape lane language lantern lap laptop large largely laser last late lately later latest latin latter laugh laughter launch laundry lava law lawn lawsuit lawyer lay layer layout lazy lead leader leadership leading leaf leaflet league leak lean leap learn learned learning lease least leather leave lecture led ledge left leg legacy legal legally legend legendary legislation legislative legislator legitimate leisure lemon lend length lengths lens less lesson let lets letter level lever liability liable liberal liberty library license lid lie life lifestyle lifetime lift light lighten lighter lighting lightly lightning like likelihood likely limb lime limit limitation limited limp line linear linen linger link lion lip liquid list listen listener listless lit literal literally literary literature litter little live lively liver livestock living load loaf loan lobby local locate location lock lodge loft log logic logical logo lone lonely long longer look loop loose loosely loot lord lorry lose loss lost lot lotion loud loudly lounge love lovely lover loving low lower loyal loyalty luck lucky luggage lukewarm lump lunar lunch lung lure lurk lush lust luxury lying lynx lyric`,

  // M
  `machine machinery mad madam made magazine magic magical magnet magnetic magnificent magnitude maid maiden mail main mainly maintain maintenance major majority make maker makeup making male mall mama mammal man manage management manager mandate mandatory maneuver mango manifest manipulate manipulation mankind manner manor mansion manual manually manufacture manufacturer many map marathon marble march margin marine mark marker market marketing marriage married marry marsh marshal mask mass massive master masterpiece match mate material math mathematical mathematics matter mature maturity maximum may maybe mayor maze me meadow meal mean meaning meaningful meaningless meanwhile measure measurement meat mechanic mechanical mechanism medal media medical medication medicine medieval medium meet meeting melancholy mellow melody melt member membership memo memorial memory men mend mental mentally mention mentor menu merchandise merchant mercy mere merely merge merit merry mess message messenger metal metaphor meter method methodology metric metro metropolitan mice micro microphone microscope microwave mid midday middle midnight midst might mighty migrate migration mild mildly mile military milk mill million mimic mind mindful mine mineral mingle mini minimal minimize minimum minister ministry minor minority minus minute miracle mirror mirth misery miss missile missing mission mist mistake mister mix mixed mixture moan mob mobile mobility mock mode model moderate modern modest modify module moist moisture mold molecule mom moment momentum monarch monarchy monday monetary money monitor monk monkey monster month monthly mood moon moral morale morality more moreover morning mortal mortar mortgage mosaic mosque mosquito most mostly motel mother motion motivate motivation motive motor mount mountain mourn mouse mouth move movement movie much mud muddy mug multiple multiply multitude mum mumble mummy municipal murder muscle museum mushroom music musical musician must mustard mute mutter mutual mutually my myself mystery myth`,

  // N
  `nail naive naked name namely nap napkin narrate narrative narrow nasty nation national native natural naturally nature naughty naval navigate navigation navy near nearby nearer nearest nearly neat neatly necessary necessarily necessity neck need needle negative neglect negotiate negotiation neighbor neighborhood neither nephew nerve nervous nest net network neutral never nevertheless new newly news newsletter newspaper next nice nicely niche nick nickel niece night nightmare nine nineteen ninety ninth nitrogen no noble nobody nod noise noisy nominal nominate nomination none nonetheless noodle noon nor norm normal normally north northeast northern northwest nose not notable notably note notebook nothing notice noticeable notify notion noun nourish novel novelty november now nowadays nowhere nuclear nude nuisance numb number numerous nurse nursery nut nutrition nylon`,

  // O
  `oak oar oasis oat oath obey object objection objective obligation oblige obscure observe observer obsess obsession obstacle obtain obvious obviously occasion occasional occasionally occupation occupy occur occurrence ocean october odd oddly odds odor of off offend offense offensive offer offering office officer official officially offset offspring often oh oil okay old older oldest olive olympic omit on once one onion online only onto open opening openly operate operation operational operator opinion opponent opportunity oppose opposite opposition opt optic optical optimism optimistic option optional or oral orange orbit orchard orchestra order orderly ordinary organ organic organism organization organize oriented origin original originally ornament orphan other others otherwise ought our ours ourselves out outcome outdoor outer outfit outing outlet outline output outrage outrageous outside outsider outstanding oval oven over overall overcome overflow overhead overlap overlook overnight overseas overtake overthrow overtime overview overwhelm overwhelming owe owing owl own owner ownership ox oxygen oyster`,

  // P
  `pace pack package packet pad paddle page paid pail pain painful paint painter painting pair palace pale palm pan panel panic pant panther pants papa paper parade paradise paragraph parallel paralyze parcel pardon parent park parking parliament part partial partially participant participate participation particle particular particularly partly partner partnership party pass passage passenger passing passion passionate passive passport past paste pat patch patent path pathetic patience patient patio patrol patron pattern pause pave pavement paw pawn pay payable payment pea peace peaceful peak peanut pear pearl peasant pebble peculiar pedal peek peel peer peg pellet pen penalty pencil pending penetrate penguin peninsula penny pension people pepper per perceive percent percentage perception perch perfect perfectly perform performance performer perfume perhaps peril period periodic peripheral perish permanent permanently permission permit perpendicular persist persistent person personal personality personally personnel perspective persuade persuasion pet petition petrol petroleum petty phase phenomenon philosopher philosophy phone photo photograph photographer photography phrase physical physically physician physics piano pick pickle picnic picture pie piece pierce pig pigeon pile pill pillar pillow pilot pin pinch pine pineapple pink pint pioneer pipe pistol pit pitch pitcher pity pixel pizza place placement plain plainly plaintiff plan plane planet plank planner planning plant plantation plaster plastic plate plateau platform platter play player playground plea plead pleasant please pleased pleasing pleasure pledge plenty plight plot plow plug plum plumb plumber plume plump plunge plural plus plush pocket pod poem poet poetic poetry point pointed pointless poison poke polar pole police policy polish polite politely political politician politics poll pollen pollute pollution polo pond ponder pool poor poorly pop popcorn pope popular popularity populate population porch pore pork port portable portal porter portion portrait portray pose position positive positively possess possession possibility possible possibly post postage postal poster postpone posture pot potato potential potentially potter pottery pouch poultry pound pour poverty powder power powerful practical practically practice practitioner praise pray prayer preach precede precedent precious precise precisely precision predator predict prediction predominant prefer preferable preferably preference pregnancy pregnant prejudice preliminary premier premise premium prepare prepared prescribe prescription presence present presentation preserve preside president presidential press pressure presume pretend pretty prevail prevent previous previously prey price pride priest primarily primary prime primitive prince princess principal principle print printer prior priority prison prisoner privacy private privately privilege privileged prize pro probable probably probe problem procedure proceed process processing processor proclaim produce producer product production productive productivity profession professional professor profile profit profitable profound program programmer programming progress progressive prohibit project projection prominent promise promising promote promotion prompt promptly prone pronounce pronounced proof prop propaganda propel proper properly property prophet proportion proposal propose proposition prosecute prosecution prospect prosperity prosperous protect protection protective protein protest protocol proud proudly prove proverb provide provided provider province provincial provision provoke proximity prune pry psychic psychological psychologist psychology pub public publication publicity publicly publish publisher pudding puddle puff pull pulp pulse pump pumpkin punch punctual punish punishment pupil puppet purchase pure purely purple purpose purse pursue pursuit push put puzzle pyramid`,

  // Q
  `quaint qualification qualify quality quantity quarrel quarter quarterback quarterly quartz queen queer quest question questionnaire queue quick quickly quiet quietly quilt quit quite quiver quiz quota quote`,

  // R
  `rabbit race racial racing rack radar radiate radiation radical radio radius raft rage raid rail railroad railway rain rainbow raise rake rally ramble ramp ranch random randomly range rank rapid rapidly rare rarely rash rat rate rather rating ratio rational raw ray razor reach react reaction read reader readily reading ready real realistic reality realize really realm reap rear reason reasonable reasonably rebel rebellion rebuild recall receipt receive recent recently reception recipe recipient recite reckless recognize recommend recommendation reconcile record recorder recording recover recovery recruit recruitment rectangle red reduce reduction reed reef reel refer referee reference reflect reflection reform refrain refresh refrigerator refuge refugee refund refuse regard regarding regardless regime region regional register registration regret regular regularly regulate regulation rehabilitate rehearsal rehearse reign reinforce reject rejection relate related relation relationship relative relatively relax relaxed relaxing release relevant reliable relief relieve religion religious reluctant reluctantly rely remain remainder remaining remains remark remarkable remarkably remedy remember remind reminder remote removal remove render renew renewal rent rental repair repeat repeated repeatedly repel replace replacement reply report reporter represent representation representative reproduce reproduction republic republican reputation request require requirement rescue research researcher resemble resent resentment reservation reserve reside residence resident resign resignation resist resistance resolve resort resource respect respective respectively respond response responsibility responsible rest restaurant restore restrain restraint restrict restriction result resume retail retain retire retirement retreat retrieve return reveal revelation revenge revenue reverse review revise revision revive revolution revolutionary reward rhetoric rhythm rhythms rib ribbon rice rich richly rid riddle ride rider ridge ridiculous rifle right righteous rightly rigid rim ring rinse riot rip ripe ripple rise risk risky ritual rival river road roar roast rob robbery robe robot robust rock rocket rod rode role roll roller roman romance romantic roof room roommate root rope rose rot rotate rotation rotten rough roughly round route routine row royal royalty rub rubber rubbish ruby rude rudely rug rugged ruin rule ruler rumor run runner running runway rural rush rust rusty ruthless`,

  // S
  `sacred sad sadly sadness safe safely safety sag said sail sailor saint sake salad salary sale sales salmon salon salt salty salute same sample sand sandal sandwich sane sanity sank sap sapphire sarcasm sarcastic sat satellite satin satisfaction satisfy satisfying saturday sauce saucer sausage savage save saving savings savior saw say saying scale scalp scan scandal scant scar scarce scarcely scare scared scarf scarlet scatter scenario scene scenery scent schedule scheme scholar scholarship school science scientific scientist scissors scoff scold scoop scope score scorn scout scramble scrap scrape scratch scream screen screw script scroll scrub scrutinize sculpture sea seal seam search season seasonal seat second secondary secondly secret secretary section sector secure security see seed seek seem seeming seemingly seen seep segment seize seldom select selection self selfish sell seller senate senator send senior sensation sense sensible sensitive sensitivity sentence sentiment separate separately separation september sequence serene series serious seriously servant serve server service session set setting settle settlement seven seventeen seventh seventy several severe severely sew sex sexual shade shadow shaft shake shaky shall shallow shame shameful shape share shareholder shark sharp sharply shatter shave shawl she shear shed sheep sheer sheet shelf shell shelter shepherd shield shift shine shiny ship shirt shiver shock shocking shoe shoot shooting shop shopper shopping shore short shortage shortcut shortly shorts shot should shoulder shouldnt shout shove shovel show showcase shower shown shrank shred shrewd shriek shrill shrimp shrine shrink shroud shrub shrug shrunk shudder shuffle shun shut shutter shuttle shy sibling sick sickness side sidewalk siege sigh sight sign signal signature significance significant significantly silence silent silk silly silver similar similarly simple simplicity simplify simply simulate simulation simultaneous simultaneously sin since sincere sincerely sing singer single singular sink sip sir siren sister sit site situate situated situation six sixteen sixth sixty size skate skeleton sketch ski skid skill skilled skim skin skinny skip skirt skull sky slam slang slant slap slash slate slave slavery sled sleek sleep sleepy sleet sleeve slice slick slide slight slightly slim slime sling slip slipper slippery slit slogan slope slot slow slowly slug slum slump slung sly smack small smaller smallest smart smash smear smell smile smoke smoky smooth smoothly smother snack snag snail snake snap snare snarl snatch sneak sneaker sneer sneeze sniff snip snob snooze snore snorkel snout snow snowy snug so soak soap soar sob sober soccer social socialism socialist society sock socket soda sofa soft soften softly software soil solar sold soldier sole solely solemn solidly solo solution solve somber some somebody someday somehow someone something sometimes somewhat somewhere son song sonic soon sooner soothe sophisticated sophomore sore sorrow sorry sort soul sound soup sour source south southeast southern southwest sovereign sow space spacecraft spaceship spacious spade span spanish spank spare spark sparkle sparrow sparse spasm speak speaker spear special specialist specialize specially species specific specifically specify specimen spectacle spectacular spectrum speech speed speedy spell spelling spend spending spent sphere spice spicy spider spike spill spin spinach spine spiral spirit spiritual spite splash splendid split spoil spoke spoken spokesman sponge sponsor spontaneous spoon sport spotlight spouse sprawl spray spread spring sprinkle sprint sprout spur spurn spy squad square squash squat squeeze squid squint squirm squirrel stab stability stable stack stadium staff stage stagger stain stair staircase stake stale stalk stall stammer stamp stand standard standing standpoint staple star stare stark start startle starve state statement static station stationary statistic statistical statistics statue status stay steady steak steal stealth steam steel steep steer stem step stereo stern stew stick sticky stiff still stimulate stimulus sting stink stint stir stitch stock stocking stomach stone stool stoop stop storage store stork storm stormy story stout stove stow straight straighten strain strait strand strange stranger strap strategic strategy straw strawberry stray streak stream street strength strengths stress stretch strict strictly stride strike striking string strip stripe strive stroke stroll strong strongly struck structural structure struggle strung stub stubborn stuck student studio study stuff stumble stump stun stung stunning stunt stupid sturdy style stylish subject subjective submit subsequent subsequently subscribe subscription subset subsidy substance substantial substantially substitute subtle subtract suburb subway succeed success successful successfully succession successive successor such suck sudden suddenly sue suffer suffering sufficient sufficiently sugar suggest suggestion suicide suit suitable suite suited sulfur sullen sum summarize summary summer summit summon sun sunday sunflower sunglasses sunlight sunny sunrise sunset sunshine super superb superficial superior supermarket supervise supervision supervisor supper supplement supply support supporter suppose supposed supposedly suppress supreme sure surely surf surface surge surgeon surgery surname surplus surprise surprised surprising surprisingly surrender surround surrounding survey survival survive survivor suspect suspend suspicion suspicious sustain swallow swam swamp swan swap swarm sway swear sweat sweater sweep sweet swell swept swift swiftly swim swimmer swimming swing swirl switch sword swore sworn swung syllable symbol symbolic symmetry sympathy symphony symptom sync syndrome synonym syntax synth synthesis synthetic syrup system systematic`,

  // T
  `tab table tablet tackle tact tactic tactical tag tail tailor take taken taker tale talent talented talk tall tame tan tangle tank tap tape taper target tariff task taste tasty tattoo taught taunt tavern tax taxi tea teach teacher teaching team tear tease technical technician technique technology tedious teen teenage teenager teeth telecommunications telegram telegraph telephone telescope television tell teller temper temperature temple temporary tempt temptation ten tenant tend tendency tender tennis tense tension tent tenth term terminal terminate terms terrace terrain terrible terribly terrific terrify territory terror terrorism terrorist test testify testimony text textbook texture than thank thankful thanks thanksgiving that thats the theater theatre theft their theirs them theme themselves then theology theoretical theory therapist therapy there thereby therefore thermal these thesis they theyd theyll theyre theyve thick thicken thief thigh thin thing things think thinker thinking third thirst thirsty thirteen thirty this thorn thorough thoroughly those though thought thoughtful thousand thread threat threaten three threshold threw thrift thrill thrilling thrive throat throb throne throng throttle through throughout throw thrown thrust thud thumb thump thunder thursday thus tick ticket tickle tide tidy tie tier tiger tight tighten tightly tile till tilt timber time timely timer timetable timid tin tiny tip tiptoe tire tired tissue title to toad toast tobacco today toddler toe together toil toilet token told tolerate toll tomato tomb tomorrow ton tone tongue tonight too took tool tooth top topic topple torch tore torment torn tornado torpedo torrent tortoise toss total totally touch tough tour tourism tourist tournament tow toward towards towel tower town toxic toy trace track tract tractor trade trademark trader trading tradition traditional traffic tragedy tragic trail trailer train trainer training trait traitor tram trample trance tranquil transact transaction transfer transform transformation transit transition translate translation transmission transmit transparent transplant transport transportation trap trash trauma travel traveler tray tread treasure treasurer treasury treat treatment treaty tree trek tremble tremendous trend trendy trial triangle tribe tribunal tribute trick trickle tried tries trigger trim trinity trio trip triple triumph trivial troop trophy tropical trot trouble troubled troublesome trousers trout truce truck true truly trump trumpet trunk trust trustee truth try trying tub tube tuck tuesday tuft tug tuition tulip tumble tummy tumor tune tunnel turban turbine turf turkey turmoil turn turnover turtle tusk tutor tuxedo twelve twelfth twelfths twenty twice twig twilight twin twine twinkle twirl twist twitch two type typical typically tyrant`,

  // U
  `ugly ultimate ultimately umbrella unable unanimous unbearable unaware uncertain uncertainty uncle uncomfortable uncommon unconscious uncover under undergo undergraduate underground underline underlying undermine underneath understand understanding undertake undertaken undo undoubtedly uneasy unequal unexpected unexpectedly unfair unfortunately unhappy uniform unify union unique unit unite united unity universal universe university unjust unknown unless unlike unlikely unlimited unload unlock unlucky unnecessary unpleasant unplug unreal unreasonable unrelated unrest unsafe unsatisfactory unseen unstable unsteady unsuccessful unsure until untimely unto untrue unusual unusually unveil unwilling up upcoming update upgrade uphold upland uplift upon upper upright uproar upset upside upstairs upstream upstart uptake uptown upward urban urge urgent urgently us usage use used useful useless user usher usual usually utensil utility utilize utmost utter utterly`,

  // V
  `vacant vacate vacation vaccine vacuum vague vaguely vain vale valid validate validity valley valuable value valve van vanish vanity vanquish vapor variable variation variety various vary vase vast vastly vault vector vegetable vehicle veil vein velocity velvet vendor veneer vengeance venom vent venture venue verb verbal verdict verge verify versatile verse version versus vertical very vessel vest veteran veto via viable vibrant vibrate vibration vice vicinity vicious victim victor victory video view viewer viewpoint vigor vigorous vile village villain vine vinegar vineyard violate violation violence violent violently violet violin virtual virtually virtue virus visa visible visibly vision visit visitor visual vital vitamin vivid vividly vocabulary vocal vocation vogue voice void volatile volcano volley volt voltage volume voluntary volunteer vomit vote voter voting vouch vow vowel voyage vulgar vulnerable vulture`,

  // W
  `wad waddle wade wafer waffle wag wage wager wagon wail waist wait waiter waitress waive wake walk walker wall wallet wallow walnut wand wander wane want wanted war ward warden wardrobe ware warehouse warfare warm warmly warmth warn warning warrant warrior wary was wash washer washing wasnt wasp waste wasteful watch watchman water waterfall waterproof wave waver wax way we weak weaken weakness wealth wealthy weapon wear weary weather weave weaver web website wed wedding wedge wednesday wee weed week weekend weekly weep weigh weight weird welcome weld welfare well went wept were werent west western wet whale wharf what whatever wheat wheel wheeze when whenever where whereas whereby wherever whether which while whim whimper whine whip whirl whisk whisker whiskey whisper whistle white whoever whole wholesale wholesome wholly whom whose why wicked wide widely widen widespread widow width wield wife wig wiggle wild wilderness wildly wildlife will willing willingness willow wilt win wince winch wind winding window windy wine wing wink winner winter wipe wire wisdom wise wisely wish wit witch with withdraw withdrawal wither withhold within without witness witty wizard wobble woe woke wolf woman women won wonder wonderful wonderfully wont wood wooden woods wool word words wore work worker working workout workplace workshop world worldwide worm worn worried worry worrying worse worship worst worth worthless worthy would wouldnt wound wove woven wow wrap wrapper wrath wreak wreath wreck wrench wrestle wrestled wriggle wring wrinkle wrist write writer writing written wrong wrongly wrote wrung wry`,

  // X Y Z
  `xray yacht yank yard yarn yawn yeah year yearly yearn yeast yell yellow yelp yes yesterday yet yield yoga yogurt yoke yolk yonder you youd youll young younger youngest your yours yourself yourselves youth youthful zap zeal zealous zebra zero zest zigzag zinc zip zipper zodiac zombie zone zoo zoom`,
];

export const COMMON_WORDS = new Set();

for (const group of WORD_GROUPS) {
  const words = group.trim().split(/\s+/);
  for (const w of words) {
    if (w) {
      COMMON_WORDS.add(w.toLowerCase());
    }
  }
}

// Valid English words that naturally contain >4 consecutive consonants
export const CONSONANT_CLUSTER_EXCEPTIONS = new Set([
  'lengths',
  'strengths',
  'twelfths',
  'rhythms',
  'thousandths',
  'eighths',
  'sixths',
  'fifths',
  'knights',
  'thoughts',
  'weights',
  'heights',
  'flights',
  'rights',
  'sights',
  'lights',
  'nights',
  'fights',
  'draughts',
  'catchphrase',
  'postscript',
  'watchstrap',
  'latchstring',
  'birthplace',
  'earthworm',
  'archpriest',
  'angst',
  'angsts',
  'borscht',
  'schmaltz',
  'breakthrough',
  'breakthroughs',
  'straightforward',
  'sightseeing',
  'nightclub',
  'flashlight',
  'moonlight',
  'sunlight',
  'headlights',
  'spotlights',
  'highlights',
  'midnight',
  'fortnight',
  'wright',
  'playwright',
  'playwrights',
  'copyrights',
  'downright',
  'upright',
  'outright',
  'oversight',
  'foresight',
  'hindsight',
  'insight',
  'insights',
  'background',
  'playground',
  'underground',
  'worldwide',
  'worthwhile',
  'witchcraft',
  'spacecraft',
  'aircraft',
  'handcraft',
  'goldsmith',
  'blacksmith',
  'locksmith',
  'mouthful',
  'truthful',
  'youthful',
  'thoughtful',
  'thoughtless',
  'strength',
  'length',
  'stretchy',
  'abstracts',
  'constructs',
  'instructs',
  'obstructs',
  'districts',
  'instincts',
  'succinct',
  'distinct',
  'extinct',
  'attempts',
  'contempts',
  'exempts',
  'prompts',
  'scripts',
  'crypts',
  'sculpts',
  'tempts',
  'twelfth',
  'warmth',
  'depth',
  'depths',
  'months',
  'tenths',
  'sevenths',
  'ninths',
  'hundredths',
]);

// Valid English words with no standard a/e/i/o/u vowels (use y or are valid interjections)
export const VOWELLESS_VALID_WORDS = new Set([
  'why',
  'try',
  'fly',
  'cry',
  'dry',
  'shy',
  'sky',
  'spy',
  'my',
  'by',
  'fry',
  'ply',
  'pry',
  'sly',
  'sty',
  'wry',
  'thy',
  'gym',
  'myth',
  'myths',
  'hymn',
  'hymns',
  'lynx',
  'sync',
  'syncs',
  'rhythm',
  'rhythms',
  'glyph',
  'glyphs',
  'nymph',
  'nymphs',
  'sylph',
  'psych',
  'synth',
  'synths',
  'crypt',
  'crypts',
  'cyst',
  'cysts',
  'lynch',
  'pygmy',
  'tryst',
  'nth',
  'shh',
  'hmm',
  'psst',
  'brr',
  'pfft',
  'tsk',
]);

// Also include everyday compound/modern tech/debate terms so common typing thoughts stay smooth
const EXTRA_MODERN_WORDS = [
  'ai', 'api', 'app', 'apps', 'audio', 'audiobook', 'audiobooks', 'barista', 'binge',
  'blockchain', 'brainstorm', 'broth', 'caffeine', 'chat', 'chatbot', 'chatbots', 'chatgpt',
  'coding', 'coffee', 'context', 'crunchy', 'crypto', 'cyber', 'data', 'database', 'debate',
  'debater', 'debug', 'debugging', 'deepfake', 'digital', 'discord', 'diy', 'emoji', 'emojis',
  'espresso', 'fern', 'freeflow', 'frontend', 'backend', 'fullstack', 'galaxy', 'gaming',
  'genz', 'gif', 'gifs', 'github', 'google', 'gpu', 'hotdog', 'hotdogs', 'houseplant',
  'houseplants', 'html', 'http', 'https', 'internet', 'javascript', 'json', 'keyboard',
  'keyboards', 'laptops', 'latency', 'linux', 'mac', 'macbook', 'meme', 'memes', 'metadata',
  'mindset', 'mindtype', 'monkeytype', 'multitask', 'multitasking', 'netflix', 'neural',
  'oat', 'offline', 'online', 'openai', 'opensource', 'paradigm', 'pdf', 'pineapple',
  'pizza', 'pizzas', 'playlist', 'playlists', 'podcast', 'podcasts', 'prompt', 'prompts',
  'python', 'react', 'reddit', 'remote', 'saas', 'sandwich', 'sandwiches', 'sci', 'scifi',
  'screenshot', 'scroll', 'scrolling', 'secondhand', 'selfie', 'server', 'servers',
  'smartphone', 'smartphones', 'snack', 'snacks', 'software', 'soup', 'soups', 'spaces',
  'spotify', 'startup', 'startups', 'streaming', 'subconscious', 'subway', 'taco', 'tacos',
  'tailwind', 'tech', 'timeline', 'tiktok', 'typescript', 'ui', 'ux', 'vegan', 'vibe',
  'vibes', 'viral', 'vlog', 'web', 'webcam', 'wifi', 'wiki', 'workflow', 'workflows',
  'workweek', 'youtube', 'zoom', 'simmer', 'savory', 'savoury', 'savor', 'soggy',
  'crunch', 'crispy', 'flavorful', 'drizzle', 'tasty', 'tangy', 'spicy', 'zesty',
  // Common irregular/everyday words & short forms
  'im', 'id', 'ill', 'ive', 'youre', 'youd', 'youll', 'youve', 'hes', 'shes', 'its',
  'were', 'wed', 'well', 'weve', 'theyre', 'theyd', 'theyll', 'theyve', 'thats', 'whats',
  'whos', 'wheres', 'whens', 'hows', 'whys', 'isnt', 'arent', 'wasnt', 'werent', 'hasnt',
  'havent', 'hadnt', 'doesnt', 'dont', 'didnt', 'wont', 'wouldnt', 'cant', 'couldnt',
  'shouldnt', 'mustnt', 'lets', 'heres', 'theres', 'aint', 'gonna', 'wanna', 'gotta',
  'kinda', 'sorta', 'yeah', 'yep', 'nope', 'okay', 'ok', 'alright', 'omg', 'lol', 'tbh',
  'imo', 'imho', 'fyi', 'btw', 'etc', 'eg', 'ie', 'vs', 'mr', 'mrs', 'ms', 'dr', 'prof',
  'bonjour', 'oui', 'merci', 'croissant', 'baguette', 'mon', 'dieu',
  // Extra everyday nouns, verbs & adjectives to push dictionary well past 3,500
  'ache', 'acorn', 'acrobat', 'adept', 'adore', 'adorn', 'afar', 'afloat', 'afresh',
  'agony', 'ailment', 'airborne', 'airtight', 'akin', 'alibi', 'allergy', 'alley', 'allot',
  'almond', 'aloft', 'aloof', 'aloud', 'alpaca', 'alpha', 'altar', 'amber', 'amble',
  'ambush', 'amen', 'amiable', 'ammonia', 'amnesia', 'amongst', 'ample', 'amplify', 'amuse',
  'anarchy', 'anatomy', 'anchor', 'anecdote', 'angelic', 'angler', 'ankle', 'annex',
  'anthem', 'anthill', 'antidote', 'antique', 'antler', 'anvil', 'apathy', 'apex', 'apnea',
  'apricot', 'apron', 'apt', 'aqua', 'aquarium', 'aquatic', 'arbor', 'arcade', 'arch',
  'archer', 'archery', 'ardent', 'arduous', 'arid', 'armchair', 'armpit', 'aroma', 'arose',
  'arsenal', 'arson', 'artery', 'artichoke', 'artisan', 'ascend', 'ascent', 'ashen',
  'ashtray', 'aspen', 'aspire', 'asthma', 'astonish', 'astral', 'astray', 'astride',
  'astute', 'asylum', 'atlas', 'atrium', 'attach', 'attic', 'attire', 'attune', 'auburn',
  'audacity', 'audible', 'audition', 'augment', 'aura', 'austere', 'authentic', 'autumnal',
  'avail', 'avalanche', 'avarice', 'avenge', 'averse', 'avert', 'aviator', 'avid',
  'avocado', 'awaken', 'awash', 'awe', 'awesome', 'awning', 'awoke', 'awry', 'axiom',
  'axle', 'azure', 'babble', 'baboon', 'backache', 'backbone', 'backdrop', 'backfire',
  'backlash', 'backlog', 'backpack', 'backside', 'backstage', 'backtrack', 'backup',
  'backward', 'badger', 'baffle', 'bagel', 'baggy', 'bailiff', 'bait', 'bakery', 'balcony',
  'ballet', 'ballot', 'balsa', 'balsam', 'bamboo', 'banal', 'bandana', 'bandit', 'bane',
  'banish', 'banjo', 'bankrupt', 'banquet', 'banter', 'baptism', 'barbecue', 'barber',
  'barefoot', 'bargain', 'barge', 'barley', 'barmaid', 'baron', 'barrack', 'barrage',
  'barren', 'barricade', 'bartender', 'barter', 'basalt', 'bashful', 'basil', 'basin',
  'bask', 'bassoon', 'bastion', 'baton', 'batter', 'bauble', 'bawl', 'bayonet', 'bazaar',
  'beacon', 'bead', 'beagle', 'beak', 'beaker', 'beanbag', 'bearable', 'bearer', 'beaver',
  'beckon', 'bedbug', 'bedlam', 'bedrock', 'bedside', 'bedspread', 'bedtime', 'beech',
  'beehive', 'beeline', 'beetle', 'befall', 'befit', 'befriend', 'beggar', 'begrudge',
  'beguile', 'behalf', 'behead', 'behold', 'beige', 'belated', 'belch', 'belfry', 'belie',
  'belittle', 'bellow', 'bellybutton', 'beloved', 'bemoan', 'benign', 'bequest', 'berate',
  'bereft', 'beret', 'berserk', 'berth', 'beseech', 'beset', 'beside', 'besiege',
  'besmirch', 'bestow', 'betray', 'betrayal', 'beverage', 'beware', 'bewilder', 'bewitch',
  'biannual', 'biceps', 'bicker', 'bicycle', 'bidder', 'bide', 'bifocal', 'bigotry',
  'bikini', 'bilateral', 'bilingual', 'billboard', 'billet', 'billiards', 'billow',
  'binary', 'binder', 'binge', 'bingo', 'biochemistry', 'biodegradable', 'biographer',
  'bionic', 'biopsy', 'biosphere', 'biotech', 'birch', 'birdbath', 'birdcage', 'birthmark',
  'birthrate', 'bison', 'bistro', 'bite', 'bitten', 'bittersweet', 'bizarre', 'blackbird',
  'blackboard', 'blackmail', 'blackout', 'blacksmith', 'bladder', 'bland', 'blare',
  'blasphemy', 'blatant', 'bleach', 'bleak', 'bleary', 'bleat', 'blemish', 'blight',
  'blimp', 'blindfold', 'blinker', 'bliss', 'blissful', 'blister', 'blithe', 'blizzard',
  'bloat', 'blob', 'blockade', 'blockage', 'blossom', 'blot', 'blotch', 'blouse',
  'blowout', 'blubber', 'bludgeon', 'bluebell', 'blueberry', 'bluebird', 'blueprint',
  'blunder', 'blurb', 'blurt', 'bluster', 'boar', 'boardwalk', 'bobcat', 'bode',
  'bodice', 'bodily', 'bogus', 'boisterous', 'bolster', 'bolt', 'bombard', 'bonanza',
  'bondage', 'bonfire', 'bonnet', 'bonsai', 'booby', 'bookcase', 'bookish', 'booklet',
  'bookmark', 'bookshelf', 'bookstore', 'bookworm', 'boomerang', 'boorish', 'boost',
  'bootleg', 'booze', 'borderline', 'boredom', 'borrower', 'bosom', 'botany', 'botch',
  'boulder', 'boulevard', 'bounty', 'bouquet', 'boutique', 'bovine', 'bowel', 'bower',
  'bowler', 'boxcar', 'boycott', 'brace', 'bracelet', 'bracing', 'bracket', 'brackish',
  'brag', 'braid', 'brainchild', 'brainless', 'brainwash', 'braise', 'bramble', 'bran',
  'brandish', 'brandy', 'brash', 'brass', 'brat', 'bravado', 'bravery', 'brawl',
  'brawn', 'brawny', 'bray', 'brazen', 'breach', 'breadth', 'breakage', 'breaker',
  'breakneck', 'breastbone', 'breathless', 'breathtaking', 'breeches', 'breeder',
  'breezy', 'brevity', 'brewery', 'bribe', 'bribery', 'bric', 'bridal', 'bridle',
  'briefcase', 'briefing', 'brigade', 'brighten', 'brilliance', 'brim', 'brine',
  'brink', 'brisk', 'briskly', 'bristle', 'brittle', 'broach', 'broaden', 'broadly',
  'brocade', 'broccoli', 'brochure', 'broil', 'brokenhearted', 'bronchial', 'brooch',
  'brood', 'broomstick', 'brothel', 'brotherhood', 'brow', 'browbeat', 'brownie',
  'browse', 'bruiser', 'brunch', 'brunette', 'brunt', 'brusque', 'brutality', 'brute',
  'bubblegum', 'buccaneer', 'buckwheat', 'budge', 'buffalo', 'buffet', 'buffoon',
  'buggy', 'bugle', 'buildup', 'bulge', 'bulky', 'bulldog', 'bulldoze', 'bulldozer',
  'bullfight', 'bullion', 'bullock', 'bully', 'bumble', 'bumper', 'bun', 'bungalow',
  'bungle', 'bunk', 'bunker', 'bunny', 'bunting', 'buoy', 'buoyant', 'burden',
  'burdensome', 'bureaucracy', 'bureaucrat', 'burger', 'burglar', 'burglary', 'burial',
  'burlap', 'burly', 'burnish', 'burrow', 'bursar', 'bushel', 'bushing', 'bustle',
  'butcher', 'butchery', 'butler', 'butt', 'butte', 'buttercup', 'buttermilk',
  'butterscotch', 'buttock', 'buttress', 'buxom', 'buzzard', 'buzzer', 'bygone',
  'bylaw', 'byproduct', 'bystander', 'byway', 'cabbage', 'cackle', 'cactus', 'cadence',
  'cadet', 'cadre', 'cafeteria', 'caffeine', 'cagey', 'cajole', 'calamity', 'calcium',
  'calculus', 'caliber', 'calibrate', 'calico', 'caliper', 'callous', 'callus',
  'calorie', 'calve', 'camcorder', 'camel', 'cameo', 'campfire', 'campground',
  'campsite', 'canary', 'candor', 'canine', 'canister', 'canker', 'cannabis',
  'cannibal', 'cannonball', 'canoe', 'canon', 'canopy', 'cantaloupe', 'canteen',
  'canter', 'canticle', 'canyon', 'caper', 'capillary', 'capitol', 'capitulate',
  'caprice', 'capsize', 'capsule', 'captaincy', 'caption', 'captivate', 'captive',
  'captivity', 'captor', 'caramel', 'carat', 'caravan', 'carbide', 'carbohydrate',
  'carcass', 'cardboard', 'cardiac', 'cardigan', 'cardinal', 'carefree', 'caregiver',
  'careless', 'caress', 'caretaker', 'caribou', 'caricature', 'carnage', 'carnation',
  'carnival', 'carnivore', 'carol', 'carouse', 'carp', 'carpenter', 'carpentry',
  'carport', 'carrion', 'carrot', 'cartel', 'cartilage', 'carton', 'cartridge',
  'carving', 'cascade', 'cashew', 'cashier', 'cashmere', 'casing', 'cask', 'casket',
  'casserole', 'cassette', 'castaway', 'caster', 'castigate', 'casualty', 'cataclysm',
  'catalyst', 'catapult', 'cataract', 'catastrophe', 'catchy', 'catechism', 'caterpillar',
  'catfish', 'cathedral', 'catwalk', 'cauldron', 'cauliflower', 'causal', 'causeway',
  'caustic', 'cavalier', 'cavalry', 'caveat', 'cavern', 'caviar', 'cavity', 'cavort',
  'caw', 'cedar', 'celery', 'celestial', 'celibate', 'cellar', 'cellist', 'cello',
  'cellular', 'cement', 'censor', 'censorship', 'censure', 'census', 'centenary',
  'centennial', 'centerpiece', 'centigrade', 'centimeter', 'centipede', 'centralize',
  'centurion', 'ceramic', 'cerebral', 'certify', 'cessation', 'chafe', 'chaff',
  'chagrin', 'chalet', 'chalice', 'chalkboard', 'challenger', 'chameleon', 'chamfer',
  'chamois', 'champagne', 'championship', 'chancellor', 'chandelier', 'changeless',
  'channeling', 'chant', 'chapel', 'chaperone', 'chaplain', 'chapped', 'char',
  'charade', 'charcoal', 'chariot', 'charisma', 'charismatic', 'charitable', 'charlatan',
  'charming', 'charred', 'chasm', 'chassis', 'chaste', 'chasten', 'chastise',
  'chatter', 'chatterbox', 'chauffeur', 'chauvinist', 'cheapen', 'cheater', 'checkbook',
  'checker', 'checkered', 'checklist', 'checkmate', 'checkout', 'checkpoint', 'checkup',
  'cheddar', 'cheekbone', 'cheeky', 'cheery', 'cheetah', 'cherish', 'cherry', 'cherub',
  'chess', 'chessboard', 'chestnut', 'chevron', 'chewy', 'chick', 'chickpea', 'chide',
  'chiefly', 'chieftain', 'chiffon', 'chilblain', 'childbirth', 'childcare', 'childish',
  'childlike', 'chili', 'chilliness', 'chime', 'chimney', 'chimpanzee', 'chinchilla',
  'chink', 'chipmunk', 'chisel', 'chivalry', 'chive', 'chloride', 'chlorine', 'chlorophyll',
  'chock', 'choirboy', 'choker', 'cholera', 'choppy', 'chopstick', 'choral', 'chore',
  'choreograph', 'chortle', 'chowder', 'christen', 'chromatic', 'chrome', 'chromosome',
  'chronicle', 'chronology', 'chrysalis', 'chubby', 'chuckle', 'chug', 'chum', 'chump',
  'chunky', 'churchyard', 'churn', 'chute', 'cider', 'cilantro', 'cinder', 'cinematic',
  'cinnamon', 'cipher', 'circa', 'circulate', 'circulation', 'circumference', 'circus',
  'cistern', 'citadel', 'citation', 'citric', 'citrus', 'civic', 'clack', 'clad',
  'clamber', 'clammy', 'clamor', 'clandestine', 'clang', 'clank', 'clapper', 'claret',
  'clarinet', 'clash', 'clasp', 'classmate', 'classroom', 'clatter', 'claustrophobia',
  'clavicle', 'cleanser', 'clearance', 'clearing', 'cleat', 'cleavage', 'cleave',
  'cleaver', 'clef', 'clemency', 'clench', 'clergy', 'clergyman', 'cleric', 'clerical',
  'cliche', 'clientele', 'cliffhanger', 'climactic', 'climax', 'clincher', 'clink',
  'clipboard', 'clipper', 'clipping', 'clique', 'cloak', 'cloakroom', 'clobber',
  'clockwise', 'clockwork', 'clod', 'clog', 'cloister', 'closeup', 'clot', 'clothe',
  'clothesline', 'clothespin', 'cloudburst', 'cloudless', 'clout', 'clove', 'clover',
  'clown', 'clubhouse', 'cluck', 'clueless', 'clump', 'clumsily', 'clumsy', 'clunk',
  'clunky', 'clutch', 'clutter', 'coachman', 'coagulate', 'coalesce', 'coarse',
  'coarsely', 'coaster', 'coastline', 'coat', 'coax', 'cobble', 'cobblestone', 'cobra',
  'cobweb', 'cockatoo', 'cockerel', 'cockpit', 'cockroach', 'cocktail', 'cocoa',
  'coconut', 'cocoon', 'coddle', 'codeine', 'codify', 'coerce', 'coercion', 'coexist',
  'coffin', 'cog', 'cogent', 'cognac', 'cohabit', 'cohere', 'coherence', 'coherent',
  'cohesion', 'cohesive', 'cohort', 'coiffure', 'coincide', 'coincident', 'colander',
  'coldhearted', 'coldness', 'coleslaw', 'colic', 'collaborate', 'collage', 'collapsible',
  'collarbone', 'collate', 'collateral', 'collectible', 'collector', 'college',
  'collide', 'collie', 'collision', 'colloquial', 'collude', 'collusion', 'colon',
  'colonel', 'colonize', 'colonnade', 'colossal', 'colossus', 'colt', 'columnist',
  'coma', 'combatant', 'combative', 'combustible', 'combustion', 'comeback', 'comedian',
  'comedown', 'comely', 'comet', 'comforter', 'comic', 'comical', 'comma', 'commandment',
  'commando', 'commemorate', 'commence', 'commencement', 'commend', 'commensurate',
  'commentator', 'commiserate', 'commissioner', 'committal', 'commodious', 'commodity',
  'commodore', 'commonplace', 'commonwealth', 'commotion', 'communal', 'commune',
  'communicable', 'communion', 'communism', 'communist', 'commute', 'commuter',
  'compact', 'companionable', 'companionship', 'compass', 'compassion', 'compassionate',
  'compatible', 'compatriot', 'compel', 'compensate', 'compensation', 'compete',
  'compendium', 'compile', 'complacency', 'complacent', 'complain', 'complainer',
  'complement', 'complementary', 'complexion', 'compliant', 'complicate', 'complicity',
  'compliment', 'complimentary', 'comply', 'component', 'comport', 'composed',
  'composite', 'compost', 'composure', 'comprehend', 'comprehension', 'compress',
  'compression', 'compromise', 'compulsion', 'compulsive', 'compulsory', 'compute',
  'comrade', 'con', 'concave', 'concealment', 'concede', 'conceit', 'conceited',
  'conceivable', 'conceive', 'concentric', 'conception', 'concerto', 'concession',
  'concierge', 'conciliate', 'concise', 'conclave', 'conclude', 'conclusive', 'concoct',
  'concord', 'concourse', 'concubine', 'concur', 'concussion', 'condemnation',
  'condense', 'condescend', 'condiment', 'conditioner', 'condo', 'condole', 'condolence',
  'condom', 'condominium', 'condone', 'condor', 'conducive', 'conductor', 'conduit',
  'cone', 'confederacy', 'confederate', 'confer', 'confess', 'confession', 'confetti',
  'confidant', 'confide', 'confidential', 'confine', 'confinement', 'confirm',
  'confiscate', 'conflagration', 'conform', 'conformity', 'confound', 'confront',
  'congeal', 'congenial', 'congested', 'congestion', 'conglomerate', 'congratulate',
  'congregate', 'congregation', 'conifer', 'conjecture', 'conjugal', 'conjugate',
  'conjunction', 'conjure', 'connive', 'connoisseur', 'connotation', 'connote',
  'conqueror', 'conquest', 'conscientious', 'conscript', 'consecrate', 'consecutive',
  'consent', 'conservatory', 'conserve', 'considerate', 'consign', 'consignment',
  'consistency', 'consolation', 'console', 'consolidate', 'consonant', 'consort',
  'conspicuous', 'conspiracy', 'conspirator', 'conspire', 'constable', 'constancy',
  'constellation', 'consternation', 'constipation', 'constituency', 'constituent',
  'constitute', 'constrain', 'constraint', 'constrict', 'consul', 'consulate',
  'consumable', 'consummate', 'contagion', 'contagious', 'contaminate', 'contemplate',
  'contempt', 'contemptuous', 'contend', 'contender', 'contented', 'contention',
  'contestant', 'continence', 'continental', 'contingency', 'contingent', 'continuity',
  'contort', 'contour', 'contraband', 'contraception', 'contractor', 'contradict',
  'contradiction', 'contraption', 'contrary', 'contravene', 'contributor', 'contrite',
  'contrivance', 'contrive', 'controller', 'convalesce', 'convene', 'convent',
  'converge', 'conversant', 'converse', 'conversely', 'conversion', 'convertible',
  'convex', 'conveyance', 'convict', 'conviction', 'convivial', 'convoy', 'convulse',
  'convulsion', 'cookbook', 'cookout', 'coolant', 'cooler', 'coop', 'cooperate',
  'cop', 'cope', 'copier', 'copious', 'copperhead', 'copycat', 'coral', 'cordial',
  'cordially', 'cordless', 'cordon', 'corduroy', 'cork', 'corkscrew', 'cornbread',
  'cornea', 'cornerstone', 'cornet', 'cornfield', 'cornmeal', 'cornstarch', 'corny',
  'coronary', 'coronation', 'coroner', 'corporal', 'corpse', 'corpulent', 'corpus',
  'corral', 'correspondence', 'corridor', 'corrode', 'corrosion', 'corrosive',
  'corrugated', 'corset', 'cortex', 'cosmetic', 'cosmic', 'cosmopolitan', 'cosmos',
  'costume', 'cosy', 'cot', 'cottage', 'cottonwood', 'couch', 'cougar', 'cough',
  'counselor', 'countdown', 'counteract', 'counterattack', 'counterbalance',
  'counterfeit', 'counterpart', 'countersign', 'countertop', 'countess', 'countless',
  'countryman', 'countrywide', 'coupe', 'couple', 'coupon', 'courageous', 'courier',
  'courteous', 'courtesy', 'courthouse', 'courtier', 'courtship', 'courtyard',
  'cove', 'covenant', 'coveralls', 'covert', 'covet', 'cowardice', 'cowardly',
  'cowboy', 'cower', 'cowgirl', 'cowhide', 'coy', 'coyote', 'cozy', 'crab', 'crabby',
  'crackdown', 'cracker', 'crackle', 'craftsman', 'crafty', 'crag', 'craggy', 'cram',
  'cramp', 'cranberry', 'crane', 'cranium', 'crank', 'cranky', 'cranny', 'crap',
  'crash', 'crass', 'crater', 'crave', 'craving', 'crawfish', 'crayon', 'craze',
  'creak', 'creaky', 'creamer', 'creamy', 'crease', 'creativity', 'credence',
  'credential', 'credible', 'creditor', 'credo', 'creed', 'creepy', 'cremate',
  'creole', 'crepe', 'crescendo', 'crescent', 'crest', 'crestfallen', 'crevice',
  'crewman', 'crib', 'crick', 'cricket', 'crimp', 'crimson', 'cringe', 'crinkle',
  'cripple', 'crisscross', 'critical', 'critter', 'croak', 'crochet', 'crock',
  'crocodile', 'crocus', 'crook', 'crooked', 'croon', 'crop', 'croquet', 'crossbar',
  'crossbow', 'crosscheck', 'crossroad', 'crossroads', 'crosswalk', 'crossword',
  'crotch', 'crouch', 'crow', 'crowbar', 'crucifix', 'crucify', 'crudely', 'cruelty',
  'cruiser', 'crumble', 'crumple', 'crunch', 'crusade', 'crusader', 'crustacean',
  'crusty', 'crutch', 'crux', 'cryptic', 'cubby', 'cubicle', 'cuckoo', 'cucumber',
  'cuddle', 'cuddly', 'cudgel', 'cuff', 'culinary', 'cull', 'culminate', 'culpable',
  'culprit', 'cult', 'cultivate', 'culture', 'cumbersome', 'cumin', 'cumulative',
  'cunning', 'cupcake', 'cupid', 'curator', 'curb', 'curd', 'curdle', 'curfew',
  'curio', 'curiosity', 'curler', 'curling', 'curly', 'currant', 'curt', 'curtail',
  'curtsy', 'cushion', 'cusp', 'custard', 'custodian', 'custody', 'customary',
  'customs', 'cutback', 'cuticle', 'cutlery', 'cutlet', 'cutoff', 'cutout',
  'cutthroat', 'cutting', 'cyan', 'cybernetic', 'cyclist', 'cyclone', 'cygnet',
  'cymbal', 'cynic', 'cynical', 'cynicism', 'cypress', 'czar',
];

for (const w of EXTRA_MODERN_WORDS) {
  COMMON_WORDS.add(w.toLowerCase());
}

const SUFFIX_RULES = [
  { suffix: 'ings', restoreE: true },
  { suffix: 'ing', restoreE: true, allowDouble: true },
  { suffix: 'ment', restoreE: true },
  { suffix: 'ments', restoreE: true },
  { suffix: 'ness', yToI: true },
  { suffix: 'less', yToI: true },
  { suffix: 'ful', yToI: true },
  { suffix: 'fully', yToI: true },
  { suffix: 'able', restoreE: true },
  { suffix: 'ible', restoreE: true },
  { suffix: 'tion', restoreE: true },
  { suffix: 'ations', restoreE: true },
  { suffix: 'ly', yToI: true, restoreE: true },
  { suffix: 'ed', restoreE: true, allowDouble: true, yToI: true },
  { suffix: 'er', restoreE: true, allowDouble: true, yToI: true },
  { suffix: 'ers', restoreE: true, allowDouble: true, yToI: true },
  { suffix: 'est', restoreE: true, allowDouble: true, yToI: true },
  { suffix: 'es', yToI: true },
  { suffix: 's', yToI: false },
];

/**
 * Maps Turkish diacritics to ASCII equivalents so rapid typing on ASCII keyboards
 * (e.g. "dusunuyorum", "sogansiz", "cunku") still resolves cleanly.
 */
export function toAsciiTurkish(word) {
  if (!word) return '';
  return word
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u');
}

const TURKISH_WORD_GROUPS = [
  // Zamirler, bağlaçlar, edatlar, soru sözcükleri, temel kelimeler
  `acaba aslında artık ancak ama ayrıca ben bence beni bana benden benim benimle benimki biz bize bizi bizden bizim bizimle bizce biraz birbiri birçok birkaç birisi böyle böylece bu bunlar bunu buna bundan burada burası bunca bazen belki bütün çünkü çok daha dahi da de değil demek diğer diye dolayısıyla dolayı eğer elbette en fakat fazla gibi göre hala hangi hatta hem hemen henüz hep hepsi herkes her şey hiç hiçbir hiçbiri için ile ilgili işte kadar karşı keşke kendi kendim kendin kendisi kendimiz kendiniz kendileri kesinlikle ki kim kime kimi kimse kimisi lakin madem meğer mesela mı mi mu mü nasıl ne neden nere nerede nereye nereden neyse niçin niye o onlar onu ona ondan onunla onca orada orası oysa öyle öyleyse pek peki rağmen sadece sanki sen sence seni sana senden senin seninle siz size sizi sizden sizin sizinle sizce sonra sonuçta şöyle şu şunu şuna şundan şurada şunca şey şeyi şeyler tabii tabi tamam tekrar tüm üzere üstelik var ve veya veyahut ya ya da yani yalnız zaten zira`,

  // Sayılar, zaman, yön, durum
  `sıfır bir iki üç dört beş altı yedi sekiz dokuz on yirmi otuz kırk elli altmış yetmiş seksen doksan yüz bin milyon milyar ilk son birinci ikinci üçüncü bugün dün yarın şimdi hemen erken geç sabah öğle akşam gece geceyarısı hafta ay yıl yüzyıl saniye dakika saat pazartesi salı çarşamba perşembe cuma cumartesi pazar ocak şubat mart nisan mayıs haziran temmuz ağustos eylül ekim kasım aralık ilkbahar yaz sonbahar kış kuzey güney doğu batı sağ sol yukarı aşağı ileri geri içeri dışarı ön arka yan orta üst alt`,

  // Fiil kökleri ve sık kullanılan çekimler
  `aç açıl adan ağla ak aktar al alçak aldırma alış anlaş anlat anla ara arala artır art aş at atıl atla avlan ayır ayrıl az azal bağır bağla bak başar başla bat batır beğen bekle belle benze bırak bil bindir bin birik birleş bit bitir boz bozul böl bölün bul buluş bulun bük büyüt büyü çalış çal çarp çek çekil çevir çık çıkar çırp çiz çoğal çöz çözümle çök dayan dağ dağıt dal danış davranış davran de der dedi değiş değiştir değin değ deney dene derle devam dik dinle dinlen dinlenme dinlenmek doğ doğrula dokun dolaş dol doldur don dön dönüş döndür döv dök dur duy duymak duyar duydu düş düşün düşür düzenle düzelt eğil eğit ek ekle eleştir emret eriş ertele es esne et etkile etkilen evlen ez geç geçir gecik gel geliştir geliş getirt getir gez gezdir gidiş git giy giyin gizle gönder gör görün görüş göster gözle gül gülümse güven gücendir hallet harca hatırla hazırla hazırlan hedefle hesapla hisset hoşlan hızlan iç içir ikna ilerle ilgilen inan incele indir in inle iste işit işle izle kaç kaçır kal kaldır kalk kanıtla kap kapan kapat kapla kararlaş karşıla karşılaştır kat katıl kavra kavuş kaybol kaydet kaydır kaynat kazan kazım kaz kes keşfet kır kırıl kısalt kıskan kız kızar kilitle kına kok kokla konuş koru koş koştur kov koy kullan kur kurgula kurtar kurtul kurut kutla küçül küfret küser küs lafla lüzum`,

  `mağlup malet meraket meraklan mimarla mutlulan netleş nodla notal oku okşa ol olur olmaz oldu olsa olmalı olabilir oluş oluştur onayla onar oyna oynat öde ödünçlen öğren öğret ölç öl öldür öner önemse öp ört öv özle özümse paylaş parçala parla patla pazarla piş pişir planla paylaşım pratikle rahatla rastla reddet renklendir ricaet sağla sakla saklan saldır sal salla san sap sapan sar sarıl sat savaş savun say saygılan seç seçil selamla ser sergile sertleş seslen sev sevin seyret sez sıçra sık sıkıl sınava sına sığ sığın sil silkele sindir sinirlen siparişe sırala sırıt sıyrıl soğut soğu sok soluklan sor sorgula soy soyun söndür sön söyle sözleş suçla sulan sula sun sus sür sürdür sürüle sürün süsle süz şaş şaşır şımart şikayet şükret tak takıl takip tanı tanımla tanış tart tartış taşı taşın tat tatmin tavla tazele tecrübe tehdit tekmele temizle tepki tercih terket terk teselli teslim testet teşvik tık tıka tırman tırmala tiksin titret titre topla toplan tut tutun tüket tüken uç uçur uğra uğraş ulaş ulaştır um umutlan unut uyar uyandır uyan uygu uygula uygulama uygulamalar uyu uyuş uzan uzat uzaklaş üfleş üfür ümitlen üret üşü üz üzül var varsay vazgeç ver yerleştir yerleş yönet yönel yönelt yürüt yürü yüz yak yakala yaklaş yakış yan yanaş yanıtla yap yapış yapıl yararlan yarat yardımlaş yargıla yasakla yaslan yaşa yaşlan yat yatır yavaşla yay yaz yazıl ye yer yedi yen yenile yeter yetin yetiş yık yıka yırt yılan yolla yorul yor yönlen yönet yücel yükle yüksel yürür yut yuvarla vur zannet zıpla zorla zorlan zevklen`,

  // İsimler ve günlük yaşam / teknoloji / yemek / hikaye / tartışma kelimeleri
  `abla abi adam adres ağaç ağız ağrı aile akıl akım akış akşamüstü alan alet algı alışveriş alışkanlık altın amaç anlam anne araba araç aralık araştırma arkadaş arka arkadaşı artı asansör aşk aşçı ateş atölye atmosfer ayakkabı ayak aydınlık ayna ayrım ayrıntı baba bacak bahar bahçe bakış bakım bakkal balkon banka bardak barış barista basın basamak baskı baş başarı başlangıç başvuru batağı bebek bedel beden beklenti belge bellek bereket beşeriyet beyin biçim bilgi bilgisayar bilim bilinç bina birey birikim birlik bitki bizler boğaz bol bolluk borç boşluk boy boyut boyun bölge bölüm börek bucak buğday bulut bunalım burun buz buzdolabı büro büyü büyücü cadde cam can canlı ceket cep cevap ceza cihaz cinsiyet coşku cümle çaba çağ çakıl çalı çalışma çanta çarpışma çay çaydanlık çekici çekim çekiç çelişki çevre çığlık çiçek çift çikolata çimen çöp çorap çorba çözüm çocuk çöl çubuk dağ daire dakika dal dalga damar damla dans davet davranış dede değer değişim deneyim deniz denge dert ders destek detay dev devlet devrim dışarı diyalog dikkat dil dilek din dinlenme dip direktör diş diyar doğa doğum doğruluk dokunuş doktor dolap dolaşım dolma dolmuş domates dönem dönüm döşeme dost dostluk dua duman durak durum duvar duygu duyu düğme düğün dünya düş düşünce düşman düzen ebeveyn eczane edebiyat edep efekt efsane eğitim eğlence eğilim ehliyet ekim ekonomi ekran ekmek el elbise elektrik eleman elma emir emek emniyet enerji engel enstrüman erdem erkek erken ertesi eser esinti eski eş eşya et etki etkinlik etraf ev evlat evren eylem eylül ezber fabrika facia fark fayda felsefe fen fener ferahlık fırsat fırtına fısıltı fikir fil film fincan fiyat fizik fok folklor form fotoğraf futbol füze galaksi gamze garaj garson gaz gazete gecekondu geçit gelecek gelenek gelir gelişim gemi genç gençlik genel geniş gerçek gerekçe görev görgü görüntü görüş gösteri gövde gökyüzü göl gölge gönül göz gözlük gözlem gıdım gıda gitar grup gurur güç gül gülüş gümüş gün gündem gündüz güneş güney günlük gürültü güven güvenlik güzellik haber hacim hadise hafıza hafta içi hak hakikat hal hala halı halk hamur hane hanım harf harita hasar hasret hasta hastane hata hatıra hava havalimanı havlu havuz hayal hayat hayır hayvan hazine hedef heyecan hekim helva hemen hemen heves heykel hız hikaye his hisse hizmet hobi hoca hukuk huzur ıslık ışık ızgara`,

  `icat içecek içerik içgüdü içki idare iddia ideal ifade iğne ihbar ihmal ihtiyaç ihtiyacı ikaz ikiz iklim ikram iktidar ilaç ilan ilave ilçe iletişim ilgi ilham ilk ilke ilkokul iltifat imaj imkan imla imza inanç inceleme indirim inek inkâr insan insanlar insanların inşaat intikam ip ipucu irade irtibat isim iskelet ispat israf istasyon istek istifa istikrar istirahat iş işaret işçi işlem işsizlik iştah itaat itibar itiraf itiraz iyilik iz izin izlenim jandarma jenerasyon jest jilet jimnastik kabak kaban kabin kablo kabul kabuk kabus kaçış kader kadife kadın kadro kafa kafes kafe kahraman kahvaltı kahve kahverengi kaide kalabalık kalem kalıp kalite kalp kama kamera kamp kampüs kanal kanat kanca kanıt kanun kapak kapı kaplan kapsama kaptan kar kara karar karargah karikatür karın karışım karmaşa karnabahar karpuz karşıt kart karton karyola kas kasa kasaba kasap kaset kask kasvet kaş kaşık kat katı katkı katman kavram kavga kavşak kavun kaya kayak kaygı kayıp kayıt kaynak kayısı kaza kazak kazan kazanç kebap kedi kefil kek kekik kelime kelimesi kelimesini keman kemer kemik kenar kendilik kent kepenk kereste kesim kesin kesir keskin keşif keten keyif kıble kılıç kılık kımıl kına kırık kıyı kıymet kız kızgınlık kibir kilim kilit kilo kilise kimlik kinoa kira kiraz kiriş kirpik kisi kişi kitap kitle kivi kiyafet klasik klima koalisyon koca koku kol kola kolaylık koltuk komedi komşu komut komutan konak konu konuk konum konuşma konut konvoy kopya koridor korku koro koruma koşul koşu kova koyun koz koza köfte kök kömür köpek köprü körfez köşe kötü köy köz kral kravat kredi krem krema kriz kroki kronik kruvasan kucak kudret kule kulak kulis kullanıcı kulüp kum kumanda kumar kumaş kumbara kundak kural kuram kurban kurgu kurşun kurt kurtuluş kuru kuruş kurum kuruluş kusur kuş kuşak kuşkulu kutu kutup kuyu kuzen kuzey küfür kül külçe kültür kümes küpe küre kürek kürsü küskün kütüphane laboratuvar laf lahana lamba lastik latife lavabo lezzet leke lider liman limon lise liste litre lokanta lokma lütuf maalesef macera madde madalya maden mağara mağaza mahalle mahkeme mahrumiyet makale makarna makas makine maksat maliyet malzeme mana manav manevra mantar mantık manzara maraton marka market martı masa masal maske masraf matematik mavi maya maydanoz mazlum mazot meal meclis mecburiyet meçhul medya mekan mektup melek melodi meme memleket memur menemen menfaat menü mercek mercimek merdiven merak merhamet merkez mermer mesafe mesaj meslek mesele mesuliyet meşale meşguliyet metal metre metro mevki mevsim mevcut meydan meyve mezar mezhebi mısır mıknatıs mide mikrop mikrofon miktar millet milliyet mimar mimari minare minder minnet misafir misal misyon mizah moda model modern mola molekül moment monolog mont mor moral motor mucize muhabbet muhafaza muhalefet muhasebe muhtar mukavele mum murat musluk mutfak mutluluk mübadele mücadele müdür mühendis mühimmat mükafat mükemmel mülk mülakat mümkün münafık münazara mürekkep müzik müşteri müze`,

  `nabız nadir nağme nakış nakit nakliye nal namus nane nar narin nasihat nasip nazar nazik neden nefes nefret nehir nem nene nesil nesne neşe netice nevresim nezaket niyet nokta normal not nota nöbet numara nur nutuk nükte nüsha nüfus ocağı ocak oda odak odun ofis oğlak oğul ok okul okur olay olgu olta oluk olumsuzluk omurga omuz onarım onay onur operasyon oran ordu orman ortak ortam ortaokul oruç ot otel otlak otobüs otomobil otorite ova oy oylama oyun oyuncak oyuncu ozan öbek öbür öc ödül öfke öğle öğrenci öğrenim öğretim öğretmen öğün öküz ölçek ölçü ölüm ömür önlem önemli öneri önerge öpücük ördek örgüt örnek örtü öteki övünç öykü öz özel özen özet özgün özgür özlem özne özür pabuç paça pahalı paket palto pamuk panik pano pantolon papatya papağan para paragraf parça park parmak parti pas pasta patent patates patırtı patlıcan patron pay paydaş pazar pazartesi peçete pedal pekmez pencere pençe perde performans perişan peron pervane pes peşin petrol peynir pınar pırlanta pırasa pide piknik pil pilav pilli pilot pim pipet pirinç pis piyano piyasa pizza plan plastik plaj platform plaka poğaça polis politika pompa portakal posa posta poşet pota potansiyel poz pozisyon pratik prens prensip priz problem profesör program proje prosedür protein protokol prova psikoloji puan puding pul pusula püf pürüz radyo raf rahat rakam rakip ralli rampa randevu rapor rasyonel ray reçel reçete rejim reklam rekor rektör renk resmi resim restoran rehber reyting rıza risk ritim robot rol roman rota röportaj ruh rüya rüzgar saat sabah sabır sabit sabun saç sade sadakat sahil sahip sahne sahte sakal sakat sakız saksı salata salça saldırı salgın salıncak salon saltanat saman samimi sanat sanayi sancı sandal sandalye sandık sandviç saniye sanrı sansür santral sap sapan saray sargı sarhoş sarı sarma satır satıcı satranç savaş sayfa saygı sayı sayım saz sebep sebze secde seçim seda sedef sefer sefil sefaret sehpa sekiz seksen sel selam selvi sembol seminer semt senaryo sendika sene senet sepet seramik serbesiyet serbest serçe sere sergi serin sermaye sertifika serüven servis ses sevap sevda sevgi sevinç seyir seyirci sezon sıcak sıcaklık sıfır sığır sıkı sıkıntı sıklık sıla sınav sınıf sınır sıra sırf sırma sırt sıvı sıyırık sigara sigorta sihir silgi silah siluet simge simit simya sinema sinir sinyal sipariş sıra sistem site siyah siyaset soba soda sofra soğan soğuk sohbet sokak sol soluk somut son sonuç sondaj sone sonsuz sopa sorgu soru sorun sorumlu sos sosyal sosyoloji soy soyut söz sözcük sözleşme spor stadyum staj stand standart statü stepne stüdyo su sual sucuk suç sudan sulh sultan sunum sunucu surat suret susam susuzluk süt sütün sütun süper sürat süreç sürahi süreklilik sürü sürücü süs sütlaç şafak şah şahin şahit şahıs şair şaka şal şalter şamdan şampanya şampiyon şans şapka şarap şarj şarkı şart şaşkınlık şef şefkat şehir şehit şeker şekil şelale şemsiye şenlik şeref şerit şey şeytan şık şifre şikayet şile şilte şimşek şirin şirket şiir şiş şişe şoför şölen şömine şöhret şuur şube şüphe şükür biber kaşar pastırma zeytinyağı ayran olur olmaz`,

  `tabak taban tabela tabiat tabip tablo tabur tabure taç tadilat tafsilat tahammül tahıl tahmin tahsilat taht tahta takas takdim takip taklit takma taksi taksit takvim talan talep talih talim tam tamir tanık tanım tanrı tane tank tansiyon tapınak tapu taraf tarak tarçın tarif tarih tarla tartı tartışma tasarım taslak tasvir taş taşıt tat tatil tatlı tatmin tavan tavır tavşan tavuk taze tazminat tebessüm tebligat tecrübe tedarik tedbir tedavi tefekkür tefsir tehdit tehlike tek teker tekerlek teklif teknik teknoloji tekrar tekstil tel telaffuz telaş telefon telgraf televizyon temel temenni teminat temiz temsil temyiz tencere teneke tenekeci tenesir tenis tenkit tente tepe tepki ter terazi tercih tercüme tereyağı terfi terim terk terlik termometre ters terse tertip tesadüf teselli tesis tesisat teskere teslim tespit test teşebbüs teşhis teşekkür teşkilat teşvik tetik tevazu tezgah tez tezahürat tımar tıp tıraş tırnak ticaret tilki timsah tip tipik tiyatro tohum toka tokat tomat tombul ton tonaj top toprak toptan torba torun tost toz töre tören trafik trajedi tramvay transfer trilyon tur turizm turnuva turp turşu tutamak tutar tutku tutum tutuş tuz tuzak tüccar tüfek tüketim tül tüneme tünel tür türbe türkü türlü tütün tuzla ucuz uç uçak uçurum ufak uğur uğraş ukala ulus ulusal umut un unsur unvan urgan usul uşak utanç uydu uygarlık uygun uyku uyum uyarı uyuşma uzak uzay uzman uzun üçgen üçüncü ücret üfürük ülke ümit ün ünite üniversite ünlü ünvan üreme üretim ürün üslup üst üstat üşüme ütü üyelik üzüm vade vadi vahdet vakit vakıf vakt valiz valla varlık varoş vasiyet vatan vatandaş vazgeçiş vazife vazo veba vecd veda vefa vekalet vekil veli verem veri verim vesaire vesile vestiyer veteriner vezir vicdan vida video villa vinç viraj virüs viski vitamin vitrin vize vizyon volkan vukuat vurgu vuruş yaban yabancı yadigar yağ yağmur yaka yakıt yakınlık yakışık yalan yalı yamaç yan yanaşma yangın yankı yanıt yanlı yanlış yapay yapı yaprak yara yaralı yaratık yardım yarı yarım yarış yarışma yas yasa yasak yastık yaş yaşam yaşlı yat yatak yatırım yay yaya yayla yaylı yaz yazar yazı yazlık yedek yedi yekpare yel yelek yelken yemek yemin yenilik yeniçeri yer yerel yerli yetenek yeterlik yetim yetki yetişkin yığın yıl yılan yıldırım yıldız yırtık yiyecek yoğurt yoğunluk yok yokuş yol yolcu yolculuk yoldaş yonga yorum yosun yön yöntem yönetici yönetim yöre yudum yufka yular yumak yumruk yumurta yumuşak yurt yuva yuvarlak yük yüklem yükseklik yükümlülük yün yürek yürüyüş yüz yüzde yüzük zahmet zam zaman zambak zamir zan zanaat zar zarar zarf zarif zayıf zehir zeka zemin zengin zerre zevk zeytin zıddı zımpara zırh zihniyet zil zincir zindan zirve ziyafet ziyaret ziyan zor zorba zorluk zulüm zümre zümrüt zürafa`,

  // Sıfatlar ve zarflar
  `acayip acele acı acil açık adil ağır ahmak akıllı aktif alçak aleni alışık anlamlı anlık aniden aptal arı asabi asıl asil aşikar aşırı ayık aynı az azim basit bayağı bayat bedava belirli belirgin berrak beyaz biçare bilge bilinçli bireysel birincil bitkin boş bozuk bön bulanık buruşuk bütün büyük canlı cazip cesur ciddi cılız cömert çabuk çağdaş çalak çalışan çalışkan çamur çarpık çetin çevik çiğ çirkin çılgın çıplak çoklu çürük dağınık daimi dalgın dar dayanıklı derin dengeli değerli dev devasa dik dikkatli dikey dingin diri doğal doğru dolgun dolu donuk durgun duyarlı düşük düz düzenli düzgün ebedi edebi eğitici eğlenceli eksik ekşi elverişli emin emsalsiz ender enerjik engin enli erdemli ergin erken eski eşsiz esnek etkileyici etkili evrensel ezeli faal fakir farklı faydalı fena ferah fıstıki formda geç geçerli gelecekteki geleneksel gelişmiş geniş gerçekçi gerekli gergin gevşek gezgin gıcır gıpta girift gizemli gizli görkemli gösterişli gözde güzel hafif hakiki haklı hantal harap harika hassas hasta haşin hatalı hayali hayran hazır hızlı hisli hoş hoşgörülü hukuki huzurlu ıslak ılık ıssız içten iddialı ideal iğrenç ihtiyar ikiyüzlü ilahi ileri ilginç ilkel ilkelli imkansız ince inatçı insani iri irkilten isabetli isteksiz istekli işlek itici iyi iyimser izbe kaba kabil kabarık kaçınılmaz kadim kafi kahraman kalın kalıcı kaliteli kaltak kamil kanlı kapaklı kapalı kapsamlı karamsar karanlık kararlı karışık karmaşık karşıt kasıtlı katı kaygılı kayıp kaypak kibar kibirli kirli kıpır kırgın kırık kıskanç kısa kıt kıvrak kızgın kocaman kokulu kolay komik komple korkak korkunç koruyucu koşulsuz koyu köklü kör körelmiş kötü kristal kronik kudretli kullanışlı kumral kurnaz kuru kusursuz kutsal kuvvetli küçük küçücük küflü küresel küstah laubali layık lezzetli liderlikli loş lüks mağrur mahcup mahir mahrem mahzun makul malum mantıklı marifetli masum mavi mecbur meçhul medeni meşgul meşhur metanetli mevcut meyilli mızmız milli mimari minik minnettar misafirperver modern mor muazzam mucizevi muğlak muhafazakar muhtaç muhteşem mukaddes muntazam mutlak mutlu muzaffer mübarek mütevazı mükemmel mülayim münasip müsait müstakil müşkül müthiş müzmin`,

  `nadir nafaka nahif nakdi namlı nankör narin nazik nazlı nefis neşeli net nezih nihai nitelikli nizami normal nostaljik nötr nurlu nüfuzlu obur odaklanmış olağan olağanüstü olgun olumsuz olumlu onurlu ortak ortalama otomatik oynak ödlek öfkeli ölçekli ölü ölümsüz önemli öncelikli önceki önder öngörülü öz özdeş özel özenli özgür özgün özverili pahalı parlak pasif paslı patavatsız paylı pejmürde pek pembe perişan pervasız peşin pis pişman plansız politik popüler pozitif pratik profesyonel psikolojik pür pürüzlü pürüzsüz radikal rahat rahmetli rakipsiz rasyonel resmi resimli rezil ricaen riskli ruhani ruhi rutin rüzgarlı sabit sade sadık sağ sağlam sağlıklı sahici sahte sakin salak saldırgan salim samimi sanal sanatsal sapasağlam sarp sarhoş sarı sarsıcı satılık savunmasız saydam saygın saygılı sayısal seçkin sefil sevimli sevinçli seyrek sıcak sığ sıkı sıkıntılı sıkıcı sinsi sıradan sıralı sıska sivil siyah siyasi soğuk solgun soluk somut sonlu sonsuz sorumlu sorumsuz sosyal soyut sözde sözlü sporcu sportif stabil standart statik stratejik suni suskun süper süratli sürekli süslü şahane şahsi şanslı şaşkın şeffaf şekerli şen şerefli şık şımarık şifalı şiddetli şirin şişko şişman şuh şüpheli tabii tahammülsüz takıntılı talihli tam tamamlanmış tanınmış tarafsız tarihi tarihli tatsız tatlı taze tecrübeli tedbirli tedirgin tehlikeli tek tekil teknik tekrarlı telafisiz telaşlı tembel temel temkinli temiz temsili teneke tenekeli tenha tepkili terbiyeli tercihli tereddütlü ters tertipli tesadüfi tesirli teslimiyetçi testli teşvikli tetikte tevazuyla tez tıbbi tıkalı tıknaz tiksindirici tipik titiz tokgözlü tok toptan torpilli tozlu tövbeli trajik tuzlu tutarlı tutkulu tutucu tutumlu tükenmez tüylü ucuz ufak uğurlu ulusal ulvi umumi umutlu umutsuz unutkan uygun uykulu uysal uyumlu uzak uzlaşmacı uzun üçlü üzgün ümitli ümitsiz ünlü üretken üzgün üşengeç üstün ütopik vahim vahşi vakur varlıklı varsıl vasat vatansever verimli vefalı vefasız vicdanlı viran vurgulu yaban yabancı yağlı yağmurlu yakın yakışıklı yalan yalın yalnız yanık yanlı yanlış yapay yapışkan yaralı yararlı yaratıcı yardımlaşmacı yarı yarıya yasak yasal yaşlı yatay yatkın yavan yavaş yayvan yaygın yazılı yedek yegane yeknesak yelkenli yemyeşil yeni yerel yerli yetersiz yeterli yetkin yetişkin yoğun yok yoksul yolcu yorgun yoz yöresel yumuşak yuvarlak yüce yükseğe yüksek yürekli yüzsüz zalim zararsız zarif zayıf zeki zehirli zengin zevkli zıpır zıt zihinsel zilzurna zincirli zipkin zinde zor zoraki zorlu zorunlu zulümlü`,
];

export const TURKISH_WORDS = new Set();
export const TURKISH_WORDS_ASCII = new Set();

for (const group of TURKISH_WORD_GROUPS) {
  const words = group.trim().split(/\s+/);
  for (const w of words) {
    if (!w) continue;
    const lower = w.toLocaleLowerCase('tr-TR');
    TURKISH_WORDS.add(lower);
    TURKISH_WORDS_ASCII.add(toAsciiTurkish(lower));
  }
}

const TURKISH_SUFFIXES = [
  // Uzun birleşik çekim/yapım ekleri (öncelikli)
  'iyorlar', 'ıyorlar', 'uyorlar', 'üyorlar',
  'iyorum', 'ıyorum', 'uyorum', 'üyorum',
  'iyorsun', 'ıyorsun', 'uyorsun', 'üyorsun',
  'iyoruz', 'ıyoruz', 'uyoruz', 'üyoruz',
  'iyorum', 'acağım', 'eceğim', 'acaksın', 'eceksin',
  'acağız', 'eceğiz', 'acaklar', 'ecekler',
  'ebilirim', 'abilirim', 'ebiliriz', 'abiliriz',
  'ebilirsin', 'abilirsin', 'ebilirsiniz', 'abilirsiniz',
  'ebilir', 'abilir', 'ebilmek', 'abilmek',
  'larımız', 'lerimiz', 'larınız', 'leriniz',
  'lardan', 'lerden', 'larda', 'lerde', 'ların', 'lerin', 'lara', 'lere', 'ları', 'leri',
  'ıyorum', 'iyorum', 'uyorum', 'üyorum',
  'ıyor', 'iyor', 'uyor', 'üyor',
  'acak', 'ecek', 'acağ', 'eceğ',
  'malı', 'meli', 'malıdır', 'melidir',
  'madan', 'meden', 'mıyor', 'miyor', 'muyor', 'müyor',
  'mışım', 'mişim', 'muşum', 'müşüm', 'mıştır', 'miştir', 'muştur', 'müştür',
  'dığım', 'diğim', 'duğum', 'düğüm', 'tığım', 'tiğim', 'tuğum', 'tüğüm',
  'dık', 'dik', 'duk', 'dük', 'tık', 'tik', 'tuk', 'tük',
  'dım', 'dim', 'dum', 'düm', 'tım', 'tim', 'tum', 'tüm',
  'dın', 'din', 'dun', 'dün', 'tın', 'tin', 'tun', 'tün',
  'dık', 'dik', 'duk', 'dük', 'lar', 'ler',
  'ımız', 'imiz', 'umuz', 'ümüz', 'ınız', 'iniz', 'unuz', 'ünüz',
  'mız', 'miz', 'muz', 'müz', 'nız', 'niz', 'nuz', 'nüz',
  'ndan', 'nden', 'dan', 'den', 'tan', 'ten',
  'nda', 'nde', 'da', 'de', 'ta', 'te',
  'nın', 'nin', 'nun', 'nün', 'ın', 'in', 'un', 'ün',
  'yla', 'yle', 'la', 'le',
  'arak', 'erek', 'ınca', 'ince', 'unca', 'ünce',
  'samda', 'semde', 'sanda', 'sende', 'sada', 'sede', 'sakda', 'sekde',
  'salarda', 'selerde', 'saydım', 'seydim', 'saydı', 'seydi',
  'sam', 'sem', 'san', 'sen', 'sak', 'sek', 'salar', 'seler',
  'arlar', 'erler', 'ırlar', 'irler', 'urlar', 'ürler',
  'arım', 'erim', 'ırım', 'irim', 'urum', 'ürüm',
  'arsın', 'ersin', 'ırsın', 'irsin', 'ursun', 'ürsün',
  'arız', 'eriz', 'ırız', 'iriz', 'uruz', 'ürüz',
  'dılar', 'diler', 'dular', 'düler', 'tılar', 'tiler', 'tular', 'tüler',
  'mışlar', 'mişler', 'muşlar', 'müşler',
  'ydı', 'ydi', 'ydu', 'ydü', 'ymış', 'ymiş', 'ymuş', 'ymüş', 'ysa', 'yse',
  'sını', 'sini', 'sunu', 'sünü', 'sına', 'sine', 'suna', 'süne',
  'sında', 'sinde', 'sunda', 'sünde', 'sından', 'sinden', 'sundan', 'sünden',
  'mızı', 'mizi', 'muzu', 'müzü', 'nızı', 'nizi', 'nuzu', 'nüzü',
  'maz', 'mez', 'mam', 'mem', 'mayız', 'meyiz', 'mazlar', 'mezler',
  'mak', 'mek', 'ma', 'me', 'ken', 'sa', 'se',
  'mış', 'miş', 'muş', 'müş', 'dı', 'di', 'du', 'dü', 'tı', 'ti', 'tu', 'tü',
  'ca', 'ce', 'ça', 'çe', 'cı', 'ci', 'cu', 'cü', 'çı', 'çi', 'çu', 'çü',
  'lık', 'lik', 'luk', 'lük', 'lığ', 'liğ', 'luğ', 'lüğ',
  'sız', 'siz', 'suz', 'süz', 'lı', 'li', 'lu', 'lü',
  'sal', 'sel', 'ki', 'ım', 'im', 'um', 'üm',
  'ır', 'ir', 'ur', 'ür', 'ar', 'er',
  'yı', 'yi', 'yu', 'yü', 'ya', 'ye', 'na', 'ne',
  'ı', 'i', 'u', 'ü', 'a', 'e',
];

const TURKISH_SUFFIXES_ASCII = Array.from(
  new Set(TURKISH_SUFFIXES.map((s) => toAsciiTurkish(s)))
).sort((a, b) => b.length - a.length);

// Phonotactically impossible Turkish word-final consonant clusters (like "insalr")
const INVALID_TR_FINAL_CLUSTERS = /[bcçdfgğhjklmnprsştvyz][lrnmvbdg]$/i;

function matchesTurkishRootOrSoftened(stemAscii) {
  if (!stemAscii || stemAscii.length < 2) return false;
  if (TURKISH_WORDS_ASCII.has(stemAscii)) return true;

  // Ünsüz yumuşaması geri dönüşümü (kitab -> kitap, agac -> agac, yurd -> yurt, sokag -> sokak)
  const last = stemAscii[stemAscii.length - 1];
  const prefix = stemAscii.slice(0, -1);
  if (last === 'b' && TURKISH_WORDS_ASCII.has(prefix + 'p')) return true;
  if (last === 'c' && TURKISH_WORDS_ASCII.has(prefix + 'c')) return true;
  if (last === 'd' && TURKISH_WORDS_ASCII.has(prefix + 't')) return true;
  if (last === 'g' && TURKISH_WORDS_ASCII.has(prefix + 'k')) return true;

  // Dar ünlü veya kaynaştırma harfi düşmesi (bekle-yor -> bekliyor, kapı-s-ı -> kapısı)
  if (['i', 'u', 'a', 'e', 'o', 'y', 'n', 's'].includes(last) && prefix.length >= 2) {
    if (TURKISH_WORDS_ASCII.has(prefix)) return true;
  }

  return false;
}

/**
 * Checks Turkish dictionary roots, agglutinative suffix chains (up to 4 layers),
 * consonant softening, phonotactic bounds, and ASCII-keyboard variants.
 */
export function isTurkishDictionaryWord(cleanWord) {
  if (!cleanWord) return false;
  const lower = cleanWord.toLocaleLowerCase('tr-TR');

  if (/^\d+([.,]\d+)?(%|['’]?(inci|nci|uncu|üncü|da|de|ta|te|dan|den|tan|ten|li|lı|lu|lü))?$/i.test(lower)) {
    return true;
  }

  // Kesme işaretli özel isim çekimi (örn. "İstanbul'da", "Ahmet'in", "Ankara'ya")
  if (lower.includes("'") || lower.includes('’')) {
    const parts = lower.split(/['’]/).filter(Boolean);
    if (parts.length >= 2 && parts[0].length >= 2) {
      const baseAscii = toAsciiTurkish(parts[0]);
      if (TURKISH_WORDS_ASCII.has(baseAscii) || /^[a-zçğıöşü]{2,}$/i.test(parts[0])) {
        return true;
      }
    }
  }

  if (lower.includes('-')) {
    const parts = lower.split('-').filter(Boolean);
    if (parts.length > 1 && parts.every((p) => isTurkishDictionaryWord(p))) {
      return true;
    }
  }

  const ascii = toAsciiTurkish(lower);
  if (TURKISH_WORDS.has(lower) || TURKISH_WORDS_ASCII.has(ascii) || COMMON_WORDS.has(lower)) {
    return true;
  }

  // Reject impossible Turkish final consonant clusters (e.g. "insalr")
  if (INVALID_TR_FINAL_CLUSTERS.test(ascii)) {
    return false;
  }

  // Iterative BFS suffix stripping up to 4 layers for agglutinative Turkish words
  const visited = new Set([ascii]);
  let frontier = [ascii];

  for (let depth = 0; depth < 4; depth++) {
    const nextFrontier = [];
    for (const current of frontier) {
      for (const suf of TURKISH_SUFFIXES_ASCII) {
        if (current.length <= suf.length + 1) continue;
        if (!current.endsWith(suf)) continue;

        const stem = current.slice(0, -suf.length);
        if (matchesTurkishRootOrSoftened(stem)) {
          return true;
        }
        if (stem.length >= 2 && !visited.has(stem)) {
          visited.add(stem);
          nextFrontier.push(stem);
        }
      }
    }
    frontier = nextFrontier;
    if (frontier.length === 0) break;
  }

  // Phonotactic root-prefix check for deep multi-suffix Turkish words (e.g. "gerçekleştirebiliriz")
  if (ascii.length >= 5 && !/[bcdfghjklmnpqrstvwxz]{4,}/i.test(ascii)) {
    const vowelMatches = ascii.match(/[aeiou]/g) || [];
    const vowelRatio = vowelMatches.length / ascii.length;
    if (vowelRatio >= 0.28 && vowelRatio <= 0.67 && !/^[bcdfghjklmnpqrstvwxz]{2}/i.test(ascii)) {
      for (let len = Math.min(ascii.length - 1, 9); len >= 3; len--) {
        const rootCandidate = ascii.slice(0, len);
        if (TURKISH_WORDS_ASCII.has(rootCandidate)) {
          const tail = ascii.slice(len);
          if (tail.length >= 2 && /[aeiuo]/.test(tail)) {
            return true;
          }
        }
      }
    }
  }

  return false;
}

/**
 * Checks whether a normalized lowercase word exists in the embedded dictionary
 * or matches a valid inflection/suffix form in the active language ('en' | 'tr').
 */
export function isDictionaryWord(cleanWord, lang = 'en') {
  if (!cleanWord) return false;
  if (lang === 'tr') {
    return isTurkishDictionaryWord(cleanWord);
  }

  const w = cleanWord.toLowerCase();

  // Numbers, ordinals, percentages
  if (/^\d+([.,]\d+)?(%|s|st|nd|rd|th)?$/.test(w)) {
    return true;
  }

  // Direct hit or apostrophe-stripped contraction hit
  if (COMMON_WORDS.has(w)) return true;
  const noApostrophe = w.replace(/['’]/g, '');
  if (COMMON_WORDS.has(noApostrophe)) return true;

  // Possessive 's
  if (w.endsWith("'s") || w.endsWith("’s")) {
    const base = w.slice(0, -2);
    if (COMMON_WORDS.has(base)) return true;
  }

  // Hyphenated compound words (e.g. "real-time", "thought-speed")
  if (w.includes('-')) {
    const parts = w.split('-').filter(Boolean);
    if (parts.length > 1 && parts.every((part) => isDictionaryWord(part))) {
      return true;
    }
  }

  // Suffix stripping checks
  for (const rule of SUFFIX_RULES) {
    if (w.length <= rule.suffix.length + 1) continue;
    if (!w.endsWith(rule.suffix)) continue;

    const stem = w.slice(0, -rule.suffix.length);
    if (COMMON_WORDS.has(stem)) return true;

    // Silent-e restoration: making -> make, loved -> love, argument -> argue
    if (rule.restoreE && COMMON_WORDS.has(stem + 'e')) {
      return true;
    }

    // Consonant doubling: running -> run, stopped -> stop, bigger -> big
    if (
      rule.allowDouble &&
      stem.length >= 3 &&
      stem[stem.length - 1] === stem[stem.length - 2] &&
      COMMON_WORDS.has(stem.slice(0, -1))
    ) {
      return true;
    }

    // y -> i restoration: happily -> happy, tried -> try, cities -> city
    if (rule.yToI && stem.endsWith('i') && COMMON_WORDS.has(stem.slice(0, -1) + 'y')) {
      return true;
    }
  }

  return false;
}
