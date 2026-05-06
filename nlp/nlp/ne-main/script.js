// =====================================================================
// NLP-Driven Cross-Modal Intelligence System
// Propaganda, Bias & Media Authenticity Detection with XAI
// — Professional-Level Implementation —
// =====================================================================

(function () {
    'use strict';

    const $ = s => document.querySelector(s);
    const $$ = s => document.querySelectorAll(s);

    // ==================== STATE ====================
    let analysisHistory = JSON.parse(localStorage.getItem('cm_history') || '[]');
    let uploadedImageData = null; // Canvas ImageData for real analysis

    // ==================== SAMPLE DATA ====================
    const SAMPLES = {
        propaganda: `BREAKING: You won't believe what they're hiding from you! The elite are TERRIFIED because the truth is finally coming out. Everyone knows the mainstream media is lying to you — wake up, people! This massive conspiracy has been exposed and they don't want you to see this. Share before it gets deleted! The government has been caught red-handed in the biggest cover-up in history. They are destroying our country and nobody has the courage to speak the truth. Only a fool would trust what they tell you on TV.`,
        biased: `The controversial new policy, which critics describe as "reckless and dangerous," was pushed through despite widespread opposition from concerned citizens. Sources close to the matter revealed that the decision was heavily influenced by corporate donors who stand to profit enormously. While supporters claim economic benefits, independent analysts paint a much grimmer picture, suggesting the real motivation is political gain ahead of elections.`,
        credible: `According to a peer-reviewed study published in the Journal of Communication Research, researchers at MIT found that false news stories spread approximately six times faster than truthful ones on social media platforms. The study, which analyzed 126,000 news stories shared by 3 million users over a decade, found that false stories were 70% more likely to be retweeted. Dr. Sarah Johnson, professor of Communications at Stanford University, noted that "these findings have significant implications for how we approach media literacy education."`,
        tamil: `இந்த செய்தி முற்றிலும் பொய்யானது! அரசாங்கம் மக்களை ஏமாற்றுகிறது. எல்லோரும் இதை பகிரவும் - உண்மை வெளிவர வேண்டும்! மீடியா உங்களுக்கு சொல்லாத அதிர்ச்சியான உண்மை இது. விழித்துக்கொள்ளுங்கள்! யாரும் நம்ப மாட்டார்கள் - ஆனால் இது உண்மை. அரசியல்வாதிகள் ஊழல் செய்கிறார்கள்.`,
        hindi: `ब्रेकिंग: सरकार ने छुपाया सबसे बड़ा सच! मीडिया आपको यह नहीं बताएगा। जागो लोगों, यह सबसे बड़ा षड्यंत्र है जो अब तक सामने आया है। शेयर करो इससे पहले कि यह डिलीट हो जाए! एलीट वर्ग डर गया है क्योंकि सच्चाई सामने आ रही है। केवल मूर्ख लोग मीडिया पर भरोसा करते हैं।`
    };

    // ==================== NLP LEXICONS ====================

    const PROPAGANDA_TECHNIQUES = {
        'Emotional Appeal': {
            patterns: [/wake up/i, /open your eyes/i, /think of the children/i, /how dare/i, /absolutely disgusting/i, /heartbreaking/i, /share before/i, /share this/i, /pray for/i, /god help/i, /our children/i, /for the sake of/i, /blood on.{0,10}hands/i, /tears in.{0,10}eyes/i, /breaks my heart/i, /enough is enough/i, /stand up for/i, /fight for our/i, /save our/i, /protect our/i, /dying because/i, /suffering because/i, /victims of/i],
            keywords: ['terrified', 'horrifying', 'devastating', 'nightmare', 'outrageous', 'disgusting', 'heartbreaking', 'shocking', 'unbelievable', 'appalling', 'sickening', 'gut-wrenching', 'harrowing', 'abhorrent', 'repulsive', 'despicable', 'tragic', 'unbearable', 'agonizing', 'torment', 'agony', 'suffering', 'misery', 'anguish', 'grief', 'sob', 'tears', 'pray', 'innocent', 'helpless', 'defenseless', 'vulnerable']
        },
        'Fear Mongering': {
            patterns: [/they'?re coming for/i, /it'?s only a matter of time/i, /the end of/i, /threat to our/i, /destroying our/i, /caught red-?handed/i, /ticking time bomb/i, /point of no return/i, /brink of/i, /on the verge of/i, /spiraling out of control/i, /wave of.{0,15}(crime|violence|terror)/i, /flood(ing|ed|s)?.{0,10}(country|border|nation)/i, /under (attack|siege|threat)/i, /at risk of/i, /before it'?s too late/i, /dark days ahead/i, /will.{0,10}(destroy|ruin|end)/i],
            keywords: ['threat', 'danger', 'catastrophe', 'catastrophic', 'disaster', 'disastrous', 'collapse', 'destroy', 'destroying', 'invasion', 'crisis', 'terrified', 'apocalypse', 'doomsday', 'annihilation', 'extinction', 'epidemic', 'pandemic', 'plague', 'surge', 'skyrocket', 'plummet', 'plunge', 'chaos', 'mayhem', 'carnage', 'bloodbath', 'warfare', 'bomb', 'explosion', 'radical', 'extremist', 'militant']
        },
        'Bandwagon / Ad Populum': {
            patterns: [/everyone knows/i, /everybody agrees/i, /the whole world/i, /millions of people/i, /no one believes/i, /nobody has the courage/i, /most people think/i, /the public demands/i, /people are fed up/i, /growing number of/i, /widespread (concern|outrage|fury)/i, /the majority of/i, /the masses/i, /the people have spoken/i, /real americans/i, /ordinary (people|citizens|folk)/i, /common sense tells/i, /any reasonable person/i],
            keywords: ['mainstream', 'masses', 'populace', 'uprising', 'movement', 'revolution']
        },
        'Name Calling / Labeling': {
            patterns: [/only a fool/i, /brainwashed/i, /traitor/i, /corrupt elite/i, /deep state/i, /the elite/i, /radical left/i, /far.?right/i, /left.?wing mob/i, /right.?wing extremist/i, /bleeding heart/i, /snowflake/i, /woke (mob|agenda|crowd)/i, /anti.?(american|national|patriot)/i, /enemy of the (people|state)/i],
            keywords: ['fool', 'sheep', 'puppet', 'traitor', 'brainwashed', 'shill', 'corrupt', 'coward', 'extremist', 'radical', 'fascist', 'communist', 'socialist', 'dictator', 'tyrant', 'thug', 'mob', 'crook', 'elitist', 'warmonger', 'demagogue', 'charlatan', 'stooge', 'hack', 'liar', 'fraud', 'hypocrite', 'spineless', 'gutless', 'incompetent', 'clueless', 'crooked']
        },
        'False Authority': {
            patterns: [/sources say/i, /insiders reveal/i, /they say/i, /experts claim/i, /whistleblower/i, /truth is finally/i, /some people say/i, /many believe/i, /it is (widely|commonly) (known|believed)/i, /reports (suggest|indicate|claim)/i, /leaked (documents?|emails?|footage)/i, /unnamed (sources?|officials?)/i, /an? insider/i, /a source.{0,15}(said|told|revealed|confirmed)/i, /top.{0,10}(scientist|expert|official|doctor)/i, /former.{0,10}(official|agent|employee)/i],
            keywords: ['leaked', 'insider', 'whistleblower', 'reveals', 'uncovered', 'unearthed']
        },
        'Loaded Language': {
            patterns: [/slammed/i, /blasted/i, /obliterated/i, /destroyed/i, /annihilated/i, /red-?handed/i, /ripped apart/i, /tore into/i, /lashed out/i, /fired back/i, /hits back/i, /doubles down/i, /sparks (outrage|fury|backlash)/i, /sends shockwaves/i, /bombshell/i, /firestorm/i, /meltdown/i],
            keywords: ['slammed', 'blasted', 'obliterated', 'crushed', 'annihilated', 'demolished', 'exposed', 'torched', 'eviscerated', 'hammered', 'pummeled', 'ravaged', 'shattered', 'decimated', 'bombshell', 'firestorm', 'backlash', 'meltdown', 'fiasco', 'debacle', 'trainwreck', 'dumpster fire', 'bloodbath', 'carnage', 'unleashed', 'rocked', 'reeling', 'erupts', 'explodes', 'implodes', 'seismic', 'tidal wave', 'tsunami']
        },
        'Exaggeration / Hyperbole': {
            patterns: [/biggest .{0,20} in history/i, /the worst .{0,20} ever/i, /never before seen/i, /unprecedented/i, /massive conspiracy/i, /the greatest .{0,20} of (all time|our time|a generation)/i, /like never before/i, /first time (in history|ever)/i, /nothing (like|short of)/i, /the most .{0,20} (in|of) (history|all time|the century)/i, /changed.{0,10}forever/i, /game.?changer/i, /earth.?shattering/i, /ground.?breaking/i, /record.?(breaking|setting|shattering)/i, /once in a (lifetime|generation|century)/i],
            keywords: ['always', 'never', 'biggest', 'massive', 'total', 'complete', 'absolute', 'unprecedented', 'unparalleled', 'staggering', 'astronomical', 'monumental', 'colossal', 'enormous', 'overwhelmingly', 'incredibly', 'unimaginable', 'inconceivable', 'historic', 'extraordinary', 'phenomenal', 'spectacular', 'breathtaking', 'jaw-dropping', 'mind-blowing', 'earth-shattering', 'catastrophic', 'epic']
        },
        'Conspiracy Rhetoric': {
            patterns: [/cover-?up/i, /they don'?t want you/i, /hidden agenda/i, /mainstream media/i, /big pharma/i, /deep state/i, /what they'?re hiding/i, /behind closed doors/i, /pulling the strings/i, /secret(ly)? (plan|plot|scheme|meeting)/i, /the real story/i, /what.{0,10}(media|news|press).{0,15}(won'?t|doesn'?t|isn'?t) (tell|show|report)/i, /follow the money/i, /connect the dots/i, /coincidence\?/i, /wake up (sheeple|people|america)/i, /manufactured (crisis|consent|outrage)/i, /controlled (opposition|narrative|media)/i, /false flag/i, /paid (actors?|protesters?|shills?)/i],
            keywords: ['conspiracy', 'coverup', 'hoax', 'scam', 'planted', 'hiding', 'suppressed', 'censored', 'silenced', 'blackout', 'propaganda', 'manipulation', 'puppet', 'orchestrated', 'staged', 'rigged', 'fabricated', 'planted', 'psyop', 'globalist']
        },
        'Appeal to Patriotism': {
            patterns: [/true (patriot|american|citizen)/i, /love (your|our|this) country/i, /founding fathers/i, /our (great|beloved) (nation|country)/i, /real (american|patriot)/i, /stand (for|with) (our|the) (flag|country|nation)/i, /values? (we|our|this country) (hold|stand|believe)/i],
            keywords: ['patriot', 'patriotic', 'nationalist', 'sovereignty', 'homeland', 'motherland', 'fatherland']
        },
        'Whataboutism / Deflection': {
            patterns: [/what about (when|the|how)/i, /but (they|he|she|the|obama|trump|biden|modi)/i, /why didn'?t (they|you|the media|anyone)/i, /nobody (complained|said anything|cared) when/i, /where (was|were) (the|your) outrage/i, /double standards?/i, /rules for thee/i, /the (real|bigger|actual) (problem|issue|story|scandal)/i],
            keywords: ['hypocrisy', 'hypocrite', 'double standard', 'whatabout']
        }
    };

    const BIAS_INDICATORS = {
        'One-Sided Framing': {
            patterns: [/critics (describe|say|argue|warn|claim|charge|contend|blast|slam)/i, /opponents (say|argue|warn|claim|charge)/i, /supporters (claim|say|argue|insist|maintain)/i, /much grimmer/i, /the (real|hidden|true) (reason|story|agenda|motive)/i, /despite (claims|evidence|protests|objections)/i, /conveniently (ignor|forget|overlook)/i, /fails? to (mention|address|acknowledge|note)/i],
            keywords: ['controversial', 'so-called', 'alleged', 'reckless', 'divisive', 'polarizing', 'embattled', 'beleaguered', 'troubled', 'ill-advised', 'misguided', 'ill-conceived', 'questionable', 'dubious', 'disputable', 'contentious']
        },
        'Selective Attribution': {
            patterns: [/sources close to/i, /insiders say/i, /according to unnamed/i, /sources reveal/i, /people familiar with/i, /those with knowledge of/i, /a person (briefed|familiar) (on|with)/i, /someone close to/i, /officials? (who|that) (spoke|asked|declined)/i, /on condition of anonymity/i, /privately (said|told|admitted|acknowledged|conceded)/i, /behind the scenes/i],
            keywords: ['allegedly', 'purportedly', 'reportedly', 'supposedly', 'ostensibly']
        },
        'Emotional Framing': {
            patterns: [/reckless and dangerous/i, /concerned citizens/i, /real motivation/i, /grimmer picture/i, /growing (fears?|concerns?|unease|anxiety|alarm)/i, /mounting (pressure|criticism|anger|fury)/i, /devastating (blow|impact|loss|toll|consequences)/i, /shocking (revelation|discovery|truth|failure)/i, /alarming (rate|trend|rise|surge|increase|decline)/i, /disturbing (trend|pattern|report|revelations?)/i, /chilling (effect|warning|reminder)/i, /damning (report|evidence|revelations?|indictment)/i],
            keywords: ['reckless', 'dangerous', 'concerned', 'grim', 'gloomy', 'dire', 'ominous', 'troubling', 'worrying', 'alarming', 'disturbing', 'unsettling', 'frightening', 'terrifying', 'devastating', 'shocking', 'appalling', 'outrageous', 'infuriating', 'heartbreaking', 'tragic', 'shameful', 'disgraceful', 'scandalous', 'brazen', 'blatant', 'egregious', 'deplorable']
        },
        'Corporate/Political Angle': {
            patterns: [/corporate donors/i, /political gain/i, /profit enormously/i, /pushed through/i, /stand to profit/i, /special interests?/i, /big (money|business|tech|oil|banks?)/i, /campaign (donors?|contributions?|cash)/i, /lobbying (efforts?|campaign|blitz)/i, /conflicts? of interest/i, /revolving door/i, /power grab/i, /land grab/i, /money grab/i, /rubber.?stamp/i, /ram(med|ming)? through/i, /fast.?track/i, /backroom (deal|negotiation)/i, /behind closed doors/i],
            keywords: ['donors', 'lobbyists', 'agenda', 'profits', 'corruption', 'cronyism', 'nepotism', 'oligarch', 'billionaire', 'plutocrat', 'kickback', 'bribery', 'payoff', 'payola', 'quid pro quo', 'sweetheart deal']
        },
        'Editorializing / Opinion as Fact': {
            patterns: [/clearly (shows?|demonstrates?|proves?|indicates?)/i, /obviously/i, /there('?s| is) no (question|doubt|denying)/i, /it('?s| is) (clear|obvious|evident|apparent|undeniable) (that|why|how)/i, /the fact (is|remains) (that)?/i, /make no mistake/i, /let('?s|us) be (clear|honest|real)/i, /the bottom line is/i, /needless to say/i, /it goes without saying/i, /anyone (can|could|would|should) see/i],
            keywords: ['obviously', 'undeniably', 'unquestionably', 'indisputably', 'undoubtedly', 'certainly', 'irrefutably']
        },
        'Weasel Words / Hedging': {
            patterns: [/some (people|experts?|critics?|analysts?|observers?) (say|believe|think|argue|suggest|warn|claim|fear|worry)/i, /there (are|is|have been) (concerns?|questions?|fears?|worries?|doubts?) (about|that|whether|over)/i, /raises? (questions?|concerns?|doubts?|eyebrows?|alarm|suspicions?)/i, /it (could|might|may) be (argued|said|that)/i, /questions? (remain|linger|persist|surround|swirl)/i],
            keywords: []
        },
        'Sensationalist Adjectives': {
            patterns: [/stunning (revelation|admission|defeat|victory|reversal|turnaround)/i, /explosive (report|allegations?|claims?|revelations?|testimony)/i, /bombshell (report|revelation|claim|allegation|testimony)/i, /seismic (shift|change|impact)/i, /jaw-?dropping/i, /eye-?popping/i, /mind-?(boggling|blowing|bending)/i],
            keywords: ['unprecedented', 'bombshell', 'explosive', 'stunning', 'staggering', 'seismic', 'landmark', 'dramatic', 'radical', 'sweeping']
        }
    };

    const CREDIBILITY_SIGNALS = {
        'Peer-reviewed Source': { patterns: [/peer-?reviewed/i, /published in.{0,30}journal/i, /journal of/i, /published in.{0,30}(lancet|nature|science|bmj|nejm|plos|proceedings)/i, /academic (paper|study|research|journal)/i], weight: 18 },
        'Named Expert': { patterns: [/dr\.\s+[a-z]/i, /professor\s+of/i, /researchers?\s+at/i, /scientists?\s+at/i, /director\s+of/i, /head\s+of/i, /chief\s+(executive|medical|scientist|economist)/i, /spokesperson\s+(for|of|at)/i, /senior\s+(fellow|analyst|researcher|adviser|advisor|editor)/i, /\b[A-Z][a-z]+\s+[A-Z][a-z]+,\s+(a |an |the )?(professor|researcher|scientist|economist|analyst|doctor|expert|director|spokesperson|fellow)/i], weight: 12 },
        'Statistical Evidence': { patterns: [/\d+\s*%/i, /study.{0,20}found/i, /data\s+shows?/i, /research.{0,20}indicates?/i, /survey.{0,15}(found|showed|revealed|indicates?)/i, /poll.{0,15}(found|showed|suggests?)/i, /statistics?\s+(show|indicate|suggest|reveal)/i, /according to (data|figures|numbers|statistics)/i, /\d+(\.\d+)?\s*(percent|per cent)/i, /rose\s+\d+/i, /fell\s+\d+/i, /increased?\s+(by\s+)?\d+/i, /decreased?\s+(by\s+)?\d+/i, /grew\s+(by\s+)?\d+/i, /declined?\s+(by\s+)?\d+/i, /dropped\s+(by\s+)?\d+/i], weight: 14 },
        'Institutional Source': { patterns: [/university\s+of/i, /institute\s+of/i, /according\s+to\s+[a-z]/i, /department\s+of/i, /ministry\s+of/i, /bureau\s+of/i, /center\s+for/i, /centre\s+for/i, /school\s+of/i, /college\s+of/i, /national\s+(institute|academy|bureau|center|centre)/i, /world\s+(health|bank|trade|economic)/i, /united\s+nations/i, /european\s+(union|commission|parliament)/i, /federal\s+(reserve|bureau|commission|agency)/i, /(reuters|associated press|afp|ap|bbc|npr|pbs|al jazeera)/i], weight: 12 },
        'Specific Numbers': { patterns: [/\d{2,}[,.]?\d*\s*(users?|people|million|billion|stories|articles|patients?|participants?|respondents?|cases?|deaths?|workers?|employees?|students?|residents?|citizens?|voters?|households?|families?|children|dollars?|euros?|pounds?|rupees?)/i], weight: 8 },
        'Methodology Mention': { patterns: [/analyzed\s+\d/i, /surveyed/i, /methodology/i, /sample\s+size/i, /over\s+a\s+decade/i, /controlled\s+(study|trial|experiment)/i, /randomized/i, /double.?blind/i, /meta.?analysis/i, /systematic\s+review/i, /longitudinal\s+study/i, /cross.?sectional/i, /representative\s+sample/i, /confidence\s+interval/i, /margin\s+of\s+error/i, /statistically\s+significant/i, /p.?value/i, /regression\s+analysis/i, /adjusted\s+for/i, /controlling\s+for/i], weight: 10 },
        'Direct Quotes': { patterns: [/"[^"]{15,}"/g, /said\s+(in\s+)?(a\s+)?(statement|interview|press|speech|testimony)/i, /told\s+(reporters?|journalists?|the\s+)/i, /in a (statement|speech|letter|report|interview)/i, /testified\s+(that|before|at)/i, /stated\s+that/i, /noted\s+that/i, /wrote\s+(in|that|on)/i, /announcing\s+(that|the)/i], weight: 8 },
        'Balanced Perspective': { patterns: [/on the other hand/i, /however,?\s+(critics?|supporters?|opponents?|some)/i, /while some.{0,30}others/i, /both sides/i, /(proponents?|supporters?)\s+(say|argue|point out|note|contend)/i, /critics?\s+(say|argue|point out|note|contend|counter|respond)/i, /declined\s+to\s+comment/i, /did\s+not\s+(respond|reply|return|comment)/i, /could\s+not\s+be\s+reached/i], weight: 10 }
    };

    const CLICKBAIT_PATTERNS = [
        { pattern: /you won'?t believe/i, label: 'Clickbait Hook' },
        { pattern: /what happen(s|ed)? next/i, label: 'Curiosity Gap' },
        { pattern: /will shock you/i, label: 'Shock Clickbait' },
        { pattern: /share before.{0,15}deleted/i, label: 'Urgency Manipulation' },
        { pattern: /they don'?t want you/i, label: 'Conspiracy Clickbait' },
        { pattern: /must (see|read|watch)/i, label: 'Command Clickbait' },
        { pattern: /number \d+ will/i, label: 'Listicle Clickbait' },
        { pattern: /^breaking:?\s/im, label: 'False Urgency' },
        { pattern: /exclusive:?\s/i, label: 'Exclusivity Claim' },
        { pattern: /exposed!*/i, label: 'Sensationalism' },
        { pattern: /what they.{0,15}hiding/i, label: 'Conspiracy Hook' },
        { pattern: /the truth.{0,15}(finally|coming|about)/i, label: 'Truth Claim' },
        { pattern: /\d+ (reasons?|ways?|things?|facts?|secrets?|tips?|tricks?|signs?|steps?) (why|that|you|to|for)/i, label: 'Listicle Format' },
        { pattern: /here'?s (what|why|how|the)/i, label: 'Promise Hook' },
        { pattern: /this is (what|why|how|the|huge|big|massive)/i, label: 'Demonstrative Hook' },
        { pattern: /everything (you need|wrong|we know)/i, label: 'Comprehensive Claim' },
        { pattern: /the (real|shocking|surprising|disturbing|ugly|hidden|untold) (truth|story|reason|secret)/i, label: 'Hidden Truth Hook' },
        { pattern: /finally (admits?|reveals?|speaks?|breaks?|confirms?)/i, label: 'Resolution Hook' },
        { pattern: /just (revealed|announced|dropped|exposed|admitted)/i, label: 'Recency Hook' },
        { pattern: /goes? (viral|wrong|sideways)/i, label: 'Virality Hook' },
        { pattern: /is (over|dead|done|finished|doomed|cancelled)/i, label: 'Finality Clickbait' },
        { pattern: /are you (ready|prepared|sitting down)/i, label: 'Anticipation Hook' },
        { pattern: /can'?t (stop|unsee|ignore|believe)/i, label: 'Compulsion Hook' },
        { pattern: /insane|crazy|wild|nuts|bonkers/i, label: 'Hyperbolic Slang' }
    ];

    const EMOTIONAL_LEXICON = {
        positive: ['good', 'great', 'excellent', 'wonderful', 'amazing', 'positive', 'success', 'successful', 'benefit', 'improve', 'improvement', 'progress', 'hope', 'hopeful', 'support', 'solution', 'breakthrough', 'innovation', 'achievement', 'accomplished', 'praise', 'praised', 'welcomed', 'celebrated', 'triumph', 'victory', 'promising', 'optimistic', 'encouraging', 'impressive', 'remarkable', 'outstanding', 'exceptional', 'thriving', 'flourishing', 'prosper', 'prosperity', 'robust', 'resilient', 'strong', 'strengthen', 'strengthened', 'boost', 'boosted', 'enhance', 'enhanced', 'commend', 'commended', 'laud', 'lauded', 'applaud', 'applauded', 'resolve', 'resolved', 'recovery', 'recover', 'restored', 'uplifting', 'inspiring', 'inspired', 'milestone', 'landmark'],
        negative: ['bad', 'terrible', 'horrible', 'awful', 'negative', 'fail', 'failure', 'failed', 'crisis', 'problem', 'threat', 'danger', 'dangerous', 'risk', 'damage', 'damaged', 'fear', 'attack', 'attacked', 'death', 'deaths', 'dead', 'deadly', 'kill', 'killed', 'killing', 'war', 'scandal', 'corrupt', 'corruption', 'lying', 'liar', 'fake', 'hiding', 'violence', 'violent', 'abuse', 'abused', 'victim', 'victims', 'suffer', 'suffered', 'suffering', 'crime', 'criminal', 'illegal', 'illicit', 'fraud', 'fraudulent', 'deceive', 'deceived', 'deception', 'betray', 'betrayal', 'betrayed', 'toxic', 'poisoned', 'collapse', 'collapsed', 'crash', 'crashed', 'plunge', 'plunged', 'declining', 'decline', 'deteriorat', 'worsen', 'worsened', 'worsening', 'worst', 'devastating', 'devastated', 'destruction', 'destructive', 'condemned', 'condemn', 'denounce', 'denounced', 'fury', 'furious', 'anger', 'angry', 'horrific', 'horrifying', 'alarming', 'alarmed', 'dire', 'grim', 'bleak', 'stark', 'severe', 'brutal', 'harsh', 'crippling', 'crippled', 'ravage', 'ravaged', 'rampant', 'surge', 'surging', 'soaring', 'escalat', 'intensif', 'turmoil', 'upheaval', 'unrest', 'controversy', 'controversial', 'contested', 'disputed', 'flawed', 'botched', 'bungled', 'mismanaged'],
        anger: ['furious', 'rage', 'anger', 'angry', 'outrage', 'outraged', 'outrageous', 'hate', 'hatred', 'disgusting', 'disgusted', 'pathetic', 'idiots', 'stupid', 'infuriated', 'infuriating', 'incensed', 'enraged', 'livid', 'seething', 'irate', 'indignant', 'indignation', 'wrath', 'wrathful', 'hostile', 'hostility', 'resentment', 'resentful', 'bitter', 'bitterness', 'venomous', 'venom', 'scathing', 'contempt', 'contemptuous', 'loathe', 'loathing', 'despise', 'abhor', 'denounce', 'condemn', 'slam', 'blast', 'lambast', 'excoriate', 'rebuke', 'berate'],
        fear: ['terrified', 'scared', 'frightened', 'panic', 'panicked', 'panicking', 'terror', 'alarming', 'alarmed', 'horrifying', 'horrified', 'nightmare', 'dread', 'dreaded', 'dreading', 'anxiety', 'anxious', 'worried', 'worrying', 'fearful', 'afraid', 'petrified', 'spooked', 'jittery', 'nervous', 'uneasy', 'unease', 'trepidation', 'apprehensive', 'apprehension', 'ominous', 'foreboding', 'menacing', 'sinister', 'eerie', 'chilling', 'haunting', 'harrowing']
    };

    /** Sensationalist / loaded verbs commonly used in biased reporting */
    const SENSATIONAL_VERBS = ['slammed', 'blasted', 'hammered', 'ripped', 'torched', 'eviscerated', 'obliterated', 'crushed', 'demolished', 'destroyed', 'annihilated', 'decimated', 'shattered', 'dismantled', 'torpedoed', 'ambushed', 'blindsided', 'broadsided', 'clobbered', 'pummeled', 'ravaged', 'savaged', 'lashed', 'lambasted', 'excoriated', 'rebuked', 'berated', 'castigated', 'pilloried', 'skewered', 'grilled', 'roasted', 'schooled', 'clapped back', 'fired back', 'hits back', 'struck back', 'fought back', 'doubled down', 'erupted', 'exploded', 'imploded', 'unraveled', 'spiraled', 'backfired', 'boomeranged', 'sparked', 'ignited', 'fueled', 'stoked', 'inflamed', 'rattled', 'rocked', 'shook', 'stunned', 'shocked', 'floored', 'blindsided', 'sucker-punched'];

    /** Absolutist language that indicates black/white thinking */
    const ABSOLUTIST_WORDS = ['always', 'never', 'every', 'everyone', 'everything', 'nobody', 'nothing', 'none', 'all', 'only', 'must', 'impossible', 'certain', 'definitely', 'absolutely', 'completely', 'totally', 'entirely', 'utterly', 'fully', 'wholly', 'purely', 'perfectly', 'undeniably', 'undoubtedly', 'unquestionably', 'indisputably', 'without doubt', 'without question', 'without exception', 'no way', 'no chance'];

    /** Opinion markers — words/phrases that indicate subjective viewpoint */
    const OPINION_MARKERS = ['i think', 'i believe', 'in my opinion', 'in my view', 'it seems', 'it appears', 'arguably', 'perhaps', 'probably', 'likely', 'possibly', 'presumably', 'supposedly', 'apparently', 'allegedly', 'reportedly', 'seemingly', 'effectively', 'essentially', 'basically', 'frankly', 'honestly', 'clearly', 'obviously', 'undoubtedly', 'certainly', 'surely', 'of course', 'needless to say'];

    // Hindi
    const HINDI_PROPAGANDA = ['ब्रेकिंग', 'सच्चाई', 'षड्यंत्र', 'छुपाया', 'जागो', 'डिलीट', 'शेयर करो', 'एलीट', 'मीडिया', 'सबसे बड़ा', 'मूर्ख', 'भरोसा', 'चौंकाने वाला', 'सनसनीखेज', 'बड़ा खुलासा', 'वायरल', 'सदमे में', 'अंधेर', 'आंखें खोलो', 'लूट', 'धोखा', 'गद्दार', 'बेनकाब', 'सबूत', 'पर्दाफाश'];
    const HINDI_CLICKBAIT = ['ब्रेकिंग', 'शेयर करो', 'डिलीट', 'छुपाया', 'वायरल', 'चौंकाने वाला', 'सनसनीखेज', 'बड़ा खुलासा', 'जानिए', 'हैरान', 'पर्दाफाश'];
    const HINDI_EMOTIONAL = ['डर', 'गुस्सा', 'चौंकाने', 'हैरान', 'खतरनाक', 'तबाही', 'बर्बाद', 'आक्रोश', 'दहशत', 'भयावह', 'विनाश', 'कहर', 'तांडव', 'हाहाकार', 'सदमा', 'कलंक', 'अपमान', 'शर्मनाक', 'दुखद', 'दर्दनाक', 'घायल', 'पीड़ित', 'हताश', 'निराश', 'क्रोध'];
    const HINDI_BIAS = ['आरोप', 'विवादित', 'विवाद', 'हमला', 'भ्रष्ट', 'भ्रष्टाचार', 'तानाशाह', 'अत्याचार', 'दमन', 'षड्यंत्र', 'धोखा', 'विश्वासघात', 'नाकाम', 'असफल', 'बदनाम', 'कलंकित', 'गिरावट', 'संकट', 'खलनायक', 'अपराधी'];
    const HINDI_LOADED = ['तबाह', 'बर्बाद', 'ध्वस्त', 'नष्ट', 'उजाड़', 'कुचल', 'रौंद', 'हराया', 'पराजित', 'मिटा', 'खत्म', 'तहस-नहस', 'भगाया', 'निकाला', 'गिराया'];

    // Tamil
    const TAMIL_PROPAGANDA = ['பொய்', 'ஏமாற்று', 'அதிர்ச்சி', 'விழித்துக்கொள்', 'பகிர', 'மீடியா', 'உண்மை', 'முற்றிலும்', 'ஊழல்', 'மோசடி', 'சதி', 'வெளிச்சம்', 'அம்பலம்', 'பரபரப்பு', 'வைரல்', 'திடுக்கிடும்', 'பயமுறுத்தல்', 'கண்டனம்', 'அரசியல்', 'ஆட்சி', 'போராட்டம்', 'துரோகம்', 'கொடுமை', 'அநீதி'];
    const TAMIL_CLICKBAIT = ['பகிர', 'அதிர்ச்சி', 'விழித்துக்கொள்', 'வைரல்', 'பரபரப்பு', 'அம்பலம்', 'திடுக்கிடும்', 'திடீர்', 'சர்ச்சை', 'பகீர்'];
    const TAMIL_EMOTIONAL = ['அச்சம்', 'கோபம்', 'பயம்', 'அதிர்ச்சி', 'ஆபத்து', 'பேரிடர்', 'வன்முறை', 'ஆத்திரம்', 'வேதனை', 'அவலம்', 'சோகம்', 'கலங்கி', 'கலங்கினார்', 'கண்ணீர்', 'அழுத', 'துக்கம்', 'துயரம்', 'வலி', 'வருத்தம்', 'வருந்தி', 'பரிதாபம்', 'இரங்கல்', 'மனமுடைந்த', 'மனவேதனை', 'நெகிழ்ச்சி', 'உருக்கம்', 'ஆவேசம்', 'ஆக்ரோஷம்', 'சீற்றம்', 'எரிச்சல்'];
    const TAMIL_BIAS = ['குற்றச்சாட்டு', 'சர்ச்சை', 'விவாதம்', 'தாக்குதல்', 'விமர்சனம்', 'கண்டனம்', 'எதிர்ப்பு', 'போராட்டம்', 'ஊழல்', 'மோசடி', 'அவதூறு', 'பழி', 'குற்றம்', 'அவமானம்', 'அவமதிப்பு', 'இழிவு'];
    const TAMIL_LOADED = ['கோமாளி', 'கூட்டாளி', 'துரோகி', 'பொய்யர்', 'மோசடிக்காரர்', 'ஒன்றுமில்லாமல்', 'ஆக்கினார்கள்', 'அழித்தார்கள்', 'நாசம்', 'அழிவு', 'வீழ்ச்சி', 'சீரழிவு', 'தோல்வி', 'ஏமாற்றம்', 'ஏமாற்றினார்', 'கொடூரம்', 'கொடுமை', 'அக்கிரமம்', 'அநியாயம்', 'அட்டூழியம்', 'கொலை', 'ஹீரோ', 'வில்லன்', 'பாவம்', 'பிச்சை', 'அனாதை', 'கண் கலங்கி', 'கண் கலங்கினார்', 'கண்ணீர் விட்ட'];

    // ==================== NLP UTILITY FUNCTIONS ====================

    /** Tokenize text into lowercase words */
    function tokenize(text) {
        return text.toLowerCase().replace(/[^\w\s\u0B80-\u0BFF\u0900-\u097F']/g, ' ').split(/\s+/).filter(w => w.length > 0);
    }

    /** Split text into sentences */
    function splitSentences(text) {
        return text.split(/[.!?।]+/).filter(s => s.trim().length > 5);
    }

    /** Detect language of the text */
    function detectLanguage(text) {
        const tamilChars = (text.match(/[\u0B80-\u0BFF]/g) || []).length;
        const hindiChars = (text.match(/[\u0900-\u097F]/g) || []).length;
        const total = text.replace(/\s/g, '').length || 1;
        if (tamilChars / total > 0.15) return 'ta';
        if (hindiChars / total > 0.15) return 'hi';
        return 'en';
    }

    /** Count syllables in an English word */
    function countSyllables(word) {
        word = word.toLowerCase().replace(/[^a-z]/g, '');
        if (word.length <= 3) return 1;
        word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
        word = word.replace(/^y/, '');
        const m = word.match(/[aeiouy]{1,2}/g);
        return m ? m.length : 1;
    }

    /** Flesch-Kincaid Grade Level */
    function fleschKincaid(text) {
        const words = tokenize(text).filter(w => /[a-z]/i.test(w));
        const sentences = splitSentences(text);
        if (words.length < 5 || sentences.length === 0) return 8;
        const syllables = words.reduce((s, w) => s + countSyllables(w), 0);
        const grade = 0.39 * (words.length / sentences.length) + 11.8 * (syllables / words.length) - 15.59;
        return Math.max(0, Math.min(20, grade));
    }

    /** Sentiment Analysis with emotion breakdown */
    function analyzeSentiment(tokens, originalText, detectedLang) {
        let pos = 0, neg = 0, anger = 0, fear = 0;
        tokens.forEach(t => {
            // Use startsWith matching for stems (e.g., 'escalat' matches 'escalating')
            if (EMOTIONAL_LEXICON.positive.some(w => t === w || (w.length >= 5 && t.startsWith(w)))) pos++;
            if (EMOTIONAL_LEXICON.negative.some(w => t === w || (w.length >= 5 && t.startsWith(w)))) neg++;
            if (EMOTIONAL_LEXICON.anger.some(w => t === w || (w.length >= 5 && t.startsWith(w)))) anger++;
            if (EMOTIONAL_LEXICON.fear.some(w => t === w || (w.length >= 5 && t.startsWith(w)))) fear++;
        });

        // Regional language emotional word detection
        let regionalEmotionalCount = 0;
        let regionalLoadedCount = 0;
        if (detectedLang === 'ta') {
            TAMIL_EMOTIONAL.forEach(w => { if (originalText.includes(w)) { neg++; regionalEmotionalCount++; } });
            TAMIL_LOADED.forEach(w => { if (originalText.includes(w)) { neg++; regionalLoadedCount++; } });
        } else if (detectedLang === 'hi') {
            HINDI_EMOTIONAL.forEach(w => { if (originalText.includes(w)) { neg++; regionalEmotionalCount++; } });
            HINDI_LOADED.forEach(w => { if (originalText.includes(w)) { neg++; regionalLoadedCount++; } });
        }

        // Also check for sensational verbs in original text
        let sensationalCount = 0;
        const lowerText = originalText.toLowerCase();
        SENSATIONAL_VERBS.forEach(v => {
            if (lowerText.includes(v)) sensationalCount++;
        });
        // For regional languages, loaded words act as sensational language
        sensationalCount += regionalLoadedCount;

        // Count absolutist words
        let absolutistCount = 0;
        ABSOLUTIST_WORDS.forEach(w => {
            const re = new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
            const m = originalText.match(re);
            if (m) absolutistCount += m.length;
        });

        // Count opinion markers
        let opinionCount = 0;
        OPINION_MARKERS.forEach(m => {
            if (lowerText.includes(m)) opinionCount++;
        });

        const total = Math.max(pos + neg, 1);
        const score = (pos - neg) / total;
        const label = score > 0.15 ? 'Positive' : score < -0.15 ? 'Negative' : 'Neutral';
        const emotionality = (neg + anger + fear) / Math.max(tokens.length, 1);
        return {
            score: +score.toFixed(3), label, pos, neg, anger, fear,
            emotionality: +emotionality.toFixed(4),
            sensationalCount, absolutistCount, opinionCount,
            regionalEmotionalCount, regionalLoadedCount
        };
    }

    /**
     * POS-like surface analysis.
     * IMPORTANT: operates on the ORIGINAL text (not lowercased tokens)
     * to correctly detect ALL CAPS words and punctuation.
     */
    function surfaceAnalysis(originalText) {
        const words = originalText.split(/\s+/).filter(w => w.length > 0);
        const allCapsWords = words.filter(w => /^[A-Z]{2,}[!?.,:;]*$/.test(w));
        const exclamationCount = (originalText.match(/!/g) || []).length;
        const questionCount = (originalText.match(/\?/g) || []).length;
        const superlatives = words.filter(w => /\b(most|worst|best|biggest|largest|greatest|highest|lowest|fastest|slowest|deadliest|richest|poorest|strongest|weakest)\b/i.test(w));
        const ellipsis = (originalText.match(/\.{3,}/g) || []).length;

        // Count quoted text segments (indicates direct sourcing)
        const quotedSegments = (originalText.match(/"[^"]{10,}"/g) || []).length + (originalText.match(/"[^"]{10,}"/g) || []).length;

        // Count hedging / qualifier words in original text
        const lowerText = originalText.toLowerCase();
        let hedgeCount = 0;
        ['may', 'might', 'could', 'possibly', 'perhaps', 'likely', 'unlikely', 'appears to', 'seems to', 'suggests', 'it is believed', 'it is thought'].forEach(h => {
            const re = new RegExp('\\b' + h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
            const m = originalText.match(re);
            if (m) hedgeCount += m.length;
        });

        return {
            allCaps: allCapsWords.length,
            allCapsWords: allCapsWords.slice(0, 5),
            exclamations: exclamationCount,
            questions: questionCount,
            superlatives: superlatives.length,
            ellipsis,
            quotedSegments,
            hedgeCount
        };
    }

    /** Named Entity Recognition (pattern-based, no lookbehind for compat) */
    function extractEntities(text) {
        const entities = [];
        const seen = new Set();

        // Person patterns: Dr./Prof./Mr./Mrs./Ms. + Name
        const persons = text.match(/(?:Dr|Prof|Mr|Mrs|Ms|Sir|Lady|Justice|Judge|Sen|Rep|Gov|Mayor|Gen|Col|Sgt|Capt|Lt)\.\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*/g) || [];
        persons.forEach(p => { if (!seen.has(p)) { seen.add(p); entities.push({ text: p.trim(), type: 'Person' }); } });

        // Person pattern: "Name, title at org" (e.g., "John Smith, director of...")
        const personTitle = text.match(/[A-Z][a-z]+\s+[A-Z][a-z]+,\s+(?:a\s+)?(?:professor|researcher|scientist|analyst|director|economist|spokesperson|fellow|expert|doctor|consultant|adviser|advisor|editor|correspondent|reporter|chairman|chairwoman|president|minister|secretary|commissioner|ambassador|attorney|lawyer)/gi) || [];
        personTitle.forEach(p => { const name = p.split(',')[0].trim(); if (!seen.has(name) && name.length > 3) { seen.add(name); entities.push({ text: name, type: 'Person' }); } });

        // "said/told/according to" + Name pattern
        const saidBy = text.match(/(?:said|told|according to)\s+[A-Z][a-z]+\s+[A-Z][a-z]+/g) || [];
        saidBy.forEach(s => { const name = s.replace(/^(said|told|according to)\s+/i, '').trim(); if (!seen.has(name) && name.length > 3) { seen.add(name); entities.push({ text: name, type: 'Person' }); } });

        // Organization patterns
        const orgs = text.match(/(?:University|Institute|Journal|Department|Ministry|Organization|Company|Foundation|Commission|Committee|Authority|Agency|Bureau|Board|Council|Court|Association|Federation|Corporation|Society)\s+(?:of|for)\s+[A-Z][a-zA-Z\s]+/g) || [];
        orgs.forEach(o => { const t = o.trim(); if (!seen.has(t)) { seen.add(t); entities.push({ text: t, type: 'Organization' }); } });

        // "The [Org Name]" patterns (e.g., "The World Health Organization")
        const theOrgs = text.match(/(?:The\s+)?(?:World|International|National|Federal|European|United|Central|Supreme|Royal)\s+[A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*/g) || [];
        theOrgs.forEach(o => { const t = o.replace(/^The\s+/i, '').trim(); if (!seen.has(t) && t.length > 5) { seen.add(t); entities.push({ text: t, type: 'Organization' }); } });

        // Institutional names (e.g., MIT, WHO, NASA, FBI, CDC, EU, UN, IMF)
        const acronyms = text.match(/\b[A-Z]{2,6}\b/g) || [];
        const commonAcronyms = new Set(['THE', 'AND', 'BUT', 'FOR', 'NOT', 'YOU', 'ALL', 'CAN', 'HAS', 'HER', 'WAS', 'ONE', 'OUR', 'OUT', 'ARE', 'GET', 'HIS', 'HAD', 'ITS', 'MAY', 'NEW', 'NOW', 'OLD', 'SAY', 'SHE', 'TOO', 'USE', 'WAY', 'WHO', 'BOY', 'DID', 'HOW', 'MAN', 'LET', 'SAY', 'OWN', 'TWO', 'ALSO']);
        acronyms.forEach(a => { if (!commonAcronyms.has(a) && !seen.has(a) && a.length >= 2) { seen.add(a); entities.push({ text: a, type: 'Institution' }); } });

        // Location patterns: "in [City/Country]"
        const locations = text.match(/\bin\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*/g) || [];
        const locIgnore = new Set(['In', 'Instead', 'Indeed', 'Including', 'Initially']);
        locations.forEach(l => {
            const loc = l.replace(/^in\s+/i, '').trim();
            if (loc.length > 2 && !locIgnore.has(loc) && !seen.has(loc)) { seen.add(loc); entities.push({ text: loc, type: 'Location' }); }
        });

        // Multi-word proper nouns (2+ capitalized words together not at sentence start)
        const multiWord = text.match(/[.!?]\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+/g) || [];
        multiWord.forEach(m => {
            const cleaned = m.replace(/^[.!?\s]+/, '').trim();
            const ignore = ['The', 'This', 'That', 'What', 'How', 'When', 'Where', 'While', 'According', 'However', 'Share', 'Only', 'But', 'And', 'Yet', 'Still', 'Even', 'Although', 'Despite', 'Since', 'After', 'Before', 'During', 'Meanwhile', 'Furthermore', 'Moreover', 'Nevertheless', 'Nonetheless', 'Instead', 'Similarly'];
            if (cleaned.length > 3 && !ignore.some(w => cleaned.startsWith(w)) && !seen.has(cleaned)) {
                seen.add(cleaned);
                entities.push({ text: cleaned, type: 'Entity' });
            }
        });

        return entities;
    }

    /** Tamil Named Entity Recognition — detects persons, parties, dates, numbers, locations */
    function extractTamilEntities(text) {
        const entities = [];
        const seen = new Set();

        // Tamil person title words followed by a Tamil name token
        // e.g. "தலைவர் விஜய்", "முதலமைச்சர் ஸ்டாலின்", "அமைச்சர் ..."
        const tamilTitleWords = ['தலைவர்', 'துணைத்தலைவர்', 'முதலமைச்சர்', 'அமைச்சர்', 'முதல்வர்', 'ஆளுநர்', 'அதிகாரி', 'நாடாளுமன்ற உறுப்பினர்', 'சட்டமன்ற உறுப்பினர்', 'நடிகர்', 'நடிகை', 'இயக்குநர்', 'தொழிலதிபர்'];
        tamilTitleWords.forEach(title => {
            const idx = text.indexOf(title);
            if (idx === -1) return;
            // Grab the next Tamil word after the title
            const after = text.slice(idx + title.length).trim();
            const nameMatch = after.match(/^([\u0B80-\u0BFF]+(?:\s[\u0B80-\u0BFF]+)?)/);
            if (nameMatch) {
                const name = nameMatch[1].trim();
                if (!seen.has(name) && name.length > 2) {
                    seen.add(name);
                    entities.push({ text: name, type: 'Person' });
                }
                // Also record the title itself
                if (!seen.has(title)) { seen.add(title); entities.push({ text: title, type: 'Role' }); }
            }
        });

        // Tamil party / org abbreviations: pattern like "த.வெ.க.", "அ.இ.அ.தி.மு.க.", "தி.மு.க."
        const partyAbbr = text.match(/[\u0B80-\u0BFF]\.(?:[\u0B80-\u0BFF]\.)+/g) || [];
        partyAbbr.forEach(p => {
            if (!seen.has(p)) { seen.add(p); entities.push({ text: p, type: 'Organization' }); }
        });

        // Tamil month names followed by a number — date entities
        const tamilMonths = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];
        tamilMonths.forEach(month => {
            // e.g. "மே 7ஆம் தேதி"
            const re = new RegExp(month + '\\s*\\d+[\u0B80-\u0BFF]*(?:\\s*[\u0B80-\u0BFF]+)?');
            const m = text.match(re);
            if (m && !seen.has(m[0])) { seen.add(m[0]); entities.push({ text: m[0].trim(), type: 'Date' }); }
        });

        // Plain numbers (Arabic numerals) in Tamil text — e.g. "108", "234"
        const numbers = text.match(/\b\d{2,}\b/g) || [];
        numbers.forEach(n => {
            if (!seen.has('NUM_' + n)) { seen.add('NUM_' + n); entities.push({ text: n, type: 'Number' }); }
        });

        // Tamil location indicators: words ending with common Tamil place suffixes
        // Simple: look for words before location-suffix words
        const locSuffix = ['மாவட்டம்', 'மாநிலம்', 'நகரம்', 'மாநகரம்', 'தலைநகர்', 'தொகுதி'];
        locSuffix.forEach(suf => {
            const idx = text.indexOf(suf);
            if (idx > 2) {
                // grab the word just before the suffix
                const before = text.slice(0, idx).trim();
                const wordMatch = before.match(/([\u0B80-\u0BFF]+)$/);
                if (wordMatch && !seen.has(wordMatch[1])) {
                    seen.add(wordMatch[1]);
                    entities.push({ text: wordMatch[1] + ' ' + suf, type: 'Location' });
                }
            }
        });

        return entities;
    }

    /** Tamil-specific credibility signals — returns { signals: string[], score: number } */
    function detectTamilCredibility(text) {
        const signals = [];
        let score = 0;

        // Specific number in context (e.g. "108 இடங்கள்") → Statistical Evidence
        if (/\d+\s*[\u0B80-\u0BFF]/.test(text)) {
            signals.push('Statistical Reference');
            score += 10;
        }

        // Date reference (e.g. "மே 7", "7ஆம் தேதி")
        if (/\bமே\b|\bஜூன்\b|\bஏப்ரல்\b|\d+ஆம்\s*தேதி/.test(text)) {
            signals.push('Date Reference');
            score += 6;
        }

        // Political title attribution
        if (/முதலமைச்சர்|அமைச்சர்|முதல்வர்|ஆளுநர்|நாடாளுமன்றம்|சட்டப்பேரவை/.test(text)) {
            signals.push('Official Title Cited');
            score += 8;
        }

        // Party/org name present
        if (/[\u0B80-\u0BFF]\.(?:[\u0B80-\u0BFF]\.)+/.test(text)) {
            signals.push('Party / Organisation Named');
            score += 8;
        }

        // Reported speech markers in Tamil
        if (/தகவல்\s*வெளியாகி|கூறினார்|தெரிவித்தார்|அறிவித்தார்|உறுதிப்படுத்தினார்/.test(text)) {
            signals.push('Reported Statement');
            score += 6;
        }

        // Election result / seat count context
        if (/இடங்களை|தேர்தல்|கைப்பற்றி|வென்றது|பெரும்பான்மை/.test(text)) {
            signals.push('Election / Result Data');
            score += 8;
        }

        return { signals, score };
    }

    // ==================== IMAGE ANALYSIS ENGINE ====================
    /**
     * Analyzes an uploaded image using Canvas API to detect:
     * - AI-generated image characteristics vs real photographs
     * - Noise pattern uniformity (AI = more uniform)
     * - Color channel correlation anomalies
     * - Edge frequency distribution
     * - Texture regularity patterns
     * - Gradient smoothness analysis
     */
    function analyzeImage(imageData) {
        const { data, width, height } = imageData;
        const totalPixels = width * height;

        // --- 1. Noise Pattern Analysis ---
        // AI images tend to have more uniform noise
        let noiseSum = 0, noiseCount = 0;
        const noiseValues = [];
        for (let y = 1; y < height - 1; y += 2) {
            for (let x = 1; x < width - 1; x += 2) {
                const i = (y * width + x) * 4;
                const top = ((y - 1) * width + x) * 4;
                const bot = ((y + 1) * width + x) * 4;
                const lft = (y * width + (x - 1)) * 4;
                const rgt = (y * width + (x + 1)) * 4;
                // Laplacian noise estimation
                for (let c = 0; c < 3; c++) {
                    const laplacian = Math.abs(4 * data[i + c] - data[top + c] - data[bot + c] - data[lft + c] - data[rgt + c]);
                    noiseValues.push(laplacian);
                    noiseSum += laplacian;
                    noiseCount++;
                }
            }
        }
        const noiseMean = noiseSum / Math.max(noiseCount, 1);
        let noiseVariance = 0;
        noiseValues.forEach(v => noiseVariance += (v - noiseMean) ** 2);
        noiseVariance /= Math.max(noiseCount, 1);
        const noiseStdDev = Math.sqrt(noiseVariance);
        // AI images: lower noise std dev (more uniform). Real photos: higher.
        const noiseUniformityScore = Math.max(0, 100 - noiseStdDev * 2);

        // --- 2. Color Channel Correlation ---
        // AI often produces unusual RGB correlations
        let rSum = 0, gSum = 0, bSum = 0;
        let rgCorr = 0, rbCorr = 0, gbCorr = 0;
        const sampleStep = Math.max(1, Math.floor(totalPixels / 5000));
        let sampleCount = 0;
        for (let i = 0; i < data.length; i += 4 * sampleStep) {
            rSum += data[i]; gSum += data[i + 1]; bSum += data[i + 2];
            sampleCount++;
        }
        const rMean = rSum / sampleCount, gMean = gSum / sampleCount, bMean = bSum / sampleCount;

        let rgNum = 0, rDen = 0, gDen = 0, bDen = 0, rbNum = 0, gbNum = 0;
        for (let i = 0; i < data.length; i += 4 * sampleStep) {
            const rd = data[i] - rMean, gd = data[i + 1] - gMean, bd = data[i + 2] - bMean;
            rgNum += rd * gd; rbNum += rd * bd; gbNum += gd * bd;
            rDen += rd * rd; gDen += gd * gd; bDen += bd * bd;
        }
        rgCorr = rgNum / (Math.sqrt(rDen * gDen) || 1);
        rbCorr = rbNum / (Math.sqrt(rDen * bDen) || 1);
        gbCorr = gbNum / (Math.sqrt(gDen * bDen) || 1);
        const avgCorrelation = (Math.abs(rgCorr) + Math.abs(rbCorr) + Math.abs(gbCorr)) / 3;
        // Very high correlation (>0.95) can indicate AI-generated uniformity
        const correlationScore = avgCorrelation > 0.92 ? Math.min((avgCorrelation - 0.9) * 500, 80) : Math.max(0, avgCorrelation * 20);

        // --- 3. Edge Frequency Analysis ---
        // AI images often lack micro-texture; real photos have rich edge detail
        let edgeCount = 0, strongEdgeCount = 0;
        for (let y = 1; y < height - 1; y += 3) {
            for (let x = 1; x < width - 1; x += 3) {
                const i = (y * width + x) * 4;
                const right = (y * width + (x + 1)) * 4;
                const below = ((y + 1) * width + x) * 4;
                const gx = Math.abs(data[i] - data[right]) + Math.abs(data[i + 1] - data[right + 1]) + Math.abs(data[i + 2] - data[right + 2]);
                const gy = Math.abs(data[i] - data[below]) + Math.abs(data[i + 1] - data[below + 1]) + Math.abs(data[i + 2] - data[below + 2]);
                const gradient = gx + gy;
                if (gradient > 30) edgeCount++;
                if (gradient > 80) strongEdgeCount++;
            }
        }
        const edgeDensity = edgeCount / Math.max(totalPixels / 9, 1);
        const edgeRatio = strongEdgeCount / Math.max(edgeCount, 1);
        // AI images tend to have fewer micro-edges (smoother)
        const edgeSmoothness = Math.max(0, 100 - edgeDensity * 200);

        // --- 4. Color Distribution Uniformity ---
        const histogram = new Array(256).fill(0);
        for (let i = 0; i < data.length; i += 4 * sampleStep) {
            const lum = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
            histogram[lum]++;
        }
        let histStd = 0;
        const histMean = sampleCount / 256;
        histogram.forEach(h => histStd += (h - histMean) ** 2);
        histStd = Math.sqrt(histStd / 256);
        // AI images can have unusual histogram peaks
        const histUniformity = Math.min(100, histStd / Math.max(histMean, 1) * 30);

        // --- 5. Gradient Smoothness ---
        // AI images tend to have smoother gradient transitions
        let gradientSmooth = 0, gradientTotal = 0;
        for (let y = 2; y < height - 2; y += 4) {
            for (let x = 2; x < width - 2; x += 4) {
                const i = (y * width + x) * 4;
                const i2 = (y * width + (x + 2)) * 4;
                const mid = (y * width + (x + 1)) * 4;
                for (let c = 0; c < 3; c++) {
                    const expected = (data[i + c] + data[i2 + c]) / 2;
                    const actual = data[mid + c];
                    if (Math.abs(actual - expected) < 3) gradientSmooth++;
                    gradientTotal++;
                }
            }
        }
        const smoothnessRate = gradientSmooth / Math.max(gradientTotal, 1);
        const smoothnessScore = Math.min(100, smoothnessRate * 120);

        // --- Composite AI Score ---
        const aiGeneratedScore = Math.round(
            noiseUniformityScore * 0.25 +
            correlationScore * 0.15 +
            edgeSmoothness * 0.25 +
            smoothnessScore * 0.20 +
            histUniformity * 0.15
        );

        // Clamp to realistic range
        const finalAIScore = Math.max(5, Math.min(95, aiGeneratedScore));
        const isLikelyAI = finalAIScore > 55;

        return {
            analyzed: true,
            aiGeneratedScore: finalAIScore,
            isLikelyAI,
            verdict: isLikelyAI ? 'Likely AI-Generated' : 'Likely Original/Real',
            metrics: {
                noiseUniformity: Math.round(noiseUniformityScore),
                colorCorrelation: Math.round(correlationScore),
                edgeSmoothness: Math.round(edgeSmoothness),
                gradientSmoothness: Math.round(smoothnessScore),
                histogramAnomaly: Math.round(histUniformity)
            },
            details: {
                noiseMean: noiseMean.toFixed(2),
                noiseStdDev: noiseStdDev.toFixed(2),
                avgChannelCorrelation: avgCorrelation.toFixed(4),
                edgeDensity: (edgeDensity * 100).toFixed(2) + '%',
                smoothnessRate: (smoothnessRate * 100).toFixed(1) + '%',
                resolution: `${width} × ${height}`,
                totalPixels: totalPixels.toLocaleString()
            },
            findings: []
        };
    }

    /** Build image analysis findings from metrics */
    function buildImageFindings(analysis) {
        const findings = [];
        const m = analysis.metrics;

        if (m.noiseUniformity > 60) {
            findings.push({ text: `High noise uniformity (${m.noiseUniformity}%) — typical of AI-generated images`, type: 'danger' });
        } else {
            findings.push({ text: `Natural noise pattern (${m.noiseUniformity}%) — consistent with real photography`, type: 'safe' });
        }

        if (m.edgeSmoothness > 55) {
            findings.push({ text: `Over-smooth edges (${m.edgeSmoothness}%) — AI models often lack micro-texture`, type: 'warning' });
        } else {
            findings.push({ text: `Rich edge detail (${m.edgeSmoothness}%) — typical of camera-captured images`, type: 'safe' });
        }

        if (m.gradientSmoothness > 60) {
            findings.push({ text: `Gradient transitions are too smooth (${m.gradientSmoothness}%) — possible AI artifact`, type: 'warning' });
        } else {
            findings.push({ text: `Natural gradient transitions (${m.gradientSmoothness}%) — no anomalies`, type: 'safe' });
        }

        if (m.colorCorrelation > 50) {
            findings.push({ text: `Unusual color channel correlation (${m.colorCorrelation}%) — may indicate AI generation`, type: 'warning' });
        } else {
            findings.push({ text: `Normal color distribution (${m.colorCorrelation}%)`, type: 'safe' });
        }

        if (m.histogramAnomaly > 50) {
            findings.push({ text: `Histogram anomaly detected (${m.histogramAnomaly}%)`, type: 'warning' });
        }

        analysis.findings = findings;
        return analysis;
    }

    // ==================== MAIN ANALYSIS FUNCTION ====================

    function runFullAnalysis(text, inputType, imageAnalysisResult) {
        const detectedLang = detectLanguage(text);
        const tokens = tokenize(text);
        const sentences = splitSentences(text);
        const wordCount = tokens.length;

        // ===== PILLAR 1: Data Ingestion =====
        const pillar1 = {
            wordCount,
            sentenceCount: sentences.length,
            avgSentenceLength: +(wordCount / Math.max(sentences.length, 1)).toFixed(1),
            language: detectedLang,
            inputType,
            charCount: text.length
        };

        // ===== PILLAR 2: Linguistic Intelligence =====

        // --- Propaganda Detection ---
        const propagandaFound = [];
        let propagandaScore = 0;

        if (detectedLang === 'en') {
            Object.entries(PROPAGANDA_TECHNIQUES).forEach(([technique, data]) => {
                let count = 0;
                const matchedPatterns = [];

                data.patterns.forEach(p => {
                    const m = text.match(p);
                    if (m) { count++; matchedPatterns.push(m[0]); }
                });

                data.keywords.forEach(k => {
                    const re = new RegExp('\\b' + k + '\\b', 'gi');
                    const m = text.match(re);
                    if (m) { count += m.length; matchedPatterns.push(...m); }
                });

                if (count > 0) {
                    const severity = count >= 3 ? 'high' : count >= 2 ? 'medium' : 'low';
                    propagandaFound.push({
                        technique, count, severity,
                        examples: [...new Set(matchedPatterns)].slice(0, 3)
                    });
                    propagandaScore += count * 10;
                }
            });
        } else if (detectedLang === 'hi') {
            HINDI_PROPAGANDA.forEach(k => {
                if (text.includes(k)) {
                    propagandaScore += 12;
                    propagandaFound.push({ technique: `Hindi Keyword: "${k}"`, count: 1, severity: 'medium', examples: [k] });
                }
            });
            // Hindi loaded language as propaganda
            HINDI_LOADED.forEach(k => {
                if (text.includes(k)) {
                    propagandaScore += 8;
                    propagandaFound.push({ technique: `Loaded Language: "${k}"`, count: 1, severity: 'low', examples: [k] });
                }
            });
        } else if (detectedLang === 'ta') {
            TAMIL_PROPAGANDA.forEach(k => {
                if (text.includes(k)) {
                    propagandaScore += 12;
                    propagandaFound.push({ technique: `Tamil Keyword: "${k}"`, count: 1, severity: 'medium', examples: [k] });
                }
            });
            // Tamil loaded language as propaganda
            TAMIL_LOADED.forEach(k => {
                if (text.includes(k)) {
                    propagandaScore += 8;
                    propagandaFound.push({ technique: `Loaded Language: "${k}"`, count: 1, severity: 'low', examples: [k] });
                }
            });
        }
        propagandaScore = Math.min(propagandaScore, 100);

        // --- Bias Detection ---
        const biasFound = [];
        let biasScore = 0;
        // English bias patterns
        Object.entries(BIAS_INDICATORS).forEach(([indicator, data]) => {
            let count = 0;
            data.patterns.forEach(p => { if (p.test(text)) count++; });
            data.keywords.forEach(k => {
                const re = new RegExp('\\b' + k + '\\b', 'gi');
                const m = text.match(re);
                if (m) count += m.length;
            });
            if (count > 0) {
                biasFound.push({ indicator, count });
                biasScore += count * 14;
            }
        });
        // Regional language bias detection
        if (detectedLang === 'ta') {
            let tamilBiasCount = 0;
            TAMIL_BIAS.forEach(k => { if (text.includes(k)) tamilBiasCount++; });
            if (tamilBiasCount > 0) {
                biasFound.push({ indicator: 'Tamil Bias Language', count: tamilBiasCount });
                biasScore += tamilBiasCount * 12;
            }
        } else if (detectedLang === 'hi') {
            let hindiBiasCount = 0;
            HINDI_BIAS.forEach(k => { if (text.includes(k)) hindiBiasCount++; });
            if (hindiBiasCount > 0) {
                biasFound.push({ indicator: 'Hindi Bias Language', count: hindiBiasCount });
                biasScore += hindiBiasCount * 12;
            }
        }
        biasScore = Math.min(biasScore, 100);

        // --- Clickbait Detection ---
        const clickbaitFound = [];
        if (detectedLang === 'en') {
            CLICKBAIT_PATTERNS.forEach(({ pattern, label }) => {
                if (pattern.test(text)) clickbaitFound.push(label);
            });
        } else if (detectedLang === 'hi') {
            HINDI_CLICKBAIT.forEach(k => { if (text.includes(k)) clickbaitFound.push(`Hindi: "${k}"`); });
        } else if (detectedLang === 'ta') {
            TAMIL_CLICKBAIT.forEach(k => { if (text.includes(k)) clickbaitFound.push(`Tamil: "${k}"`); });
        }
        const clickbaitScore = Math.min(clickbaitFound.length * 16, 100);

        // --- Sentiment ---
        const sentiment = analyzeSentiment(tokens, text, detectedLang);

        // --- NER ---
        const entities = extractEntities(text);
        // For Tamil/Hindi, also run regional NER and merge
        if (detectedLang === 'ta') {
            const tamilEntities = extractTamilEntities(text);
            tamilEntities.forEach(e => {
                if (!entities.some(ex => ex.text === e.text)) entities.push(e);
            });
        }

        // --- Surface Analysis (CAPS, punctuation — from ORIGINAL text) ---
        const surface = surfaceAnalysis(text);

        // --- Readability ---
        const readabilityGrade = detectedLang === 'en' ? fleschKincaid(text) : 10;

        // --- Credibility Signals ---
        const credibilityFound = [];
        let credibilityScore = 0;
        Object.entries(CREDIBILITY_SIGNALS).forEach(([signal, data]) => {
            let matched = false;
            data.patterns.forEach(p => { if (p.test(text)) matched = true; });
            if (matched) {
                credibilityFound.push(signal);
                credibilityScore += data.weight;
            }
        });
        // Tamil-specific credibility signals
        if (detectedLang === 'ta') {
            const tamilCred = detectTamilCredibility(text);
            tamilCred.signals.forEach(s => { if (!credibilityFound.includes(s)) credibilityFound.push(s); });
            credibilityScore += tamilCred.score;
        }
        credibilityScore = Math.min(credibilityScore, 100);

        const pillar2 = {
            propagandaFound, propagandaScore,
            biasFound, biasScore,
            clickbaitFound, clickbaitScore,
            sentiment, entities, surface,
            readabilityGrade: +readabilityGrade.toFixed(1),
            credibilityFound, credibilityScore
        };

        // ===== PILLAR 3: Visual Forensics =====
        let pillar3;
        if (inputType === 'image' && imageAnalysisResult) {
            pillar3 = imageAnalysisResult;
        } else {
            pillar3 = {
                analyzed: false,
                note: 'No image provided — visual forensics requires image input. Upload an image to check if it is AI-generated or a real photograph.',
                aiGeneratedScore: 0,
                isLikelyAI: false
            };
        }

        // ===== PILLAR 4: Cross-Modal Fusion & XAI =====

        // Unreliability signals (higher = less trustworthy)
        const unreliableSignals =
            propagandaScore * 0.28 +
            clickbaitScore * 0.18 +
            biasScore * 0.12 +
            sentiment.emotionality * 150 +
            Math.min(surface.allCaps * 4, 30) +
            Math.min(surface.exclamations * 3, 20) +
            Math.min(sentiment.sensationalCount * 3, 25) +
            Math.min(sentiment.absolutistCount * 2, 20) +
            Math.min(sentiment.opinionCount * 2, 15) +
            Math.min(surface.superlatives * 2, 15);

        // Reliability signals (higher = more trustworthy)
        const reliableSignals =
            credibilityScore * 0.40 +
            Math.min(readabilityGrade / 16 * 40, 40) +
            Math.min(entities.length * 3, 25) +
            Math.min(surface.quotedSegments * 5, 20) +
            Math.min(surface.hedgeCount * 2, 10);

        let credibility = Math.round(
            50 + reliableSignals * 0.55 - unreliableSignals * 0.50
        );

        // Image adjustment
        if (inputType === 'image' && pillar3.analyzed) {
            if (pillar3.isLikelyAI) {
                credibility = Math.max(5, credibility - Math.round(pillar3.aiGeneratedScore * 0.3));
            }
        }

        credibility = Math.max(0, Math.min(100, credibility));
        if (wordCount < 10 && inputType === 'text') {
            credibility = Math.max(credibility, 30);
            credibility = Math.min(credibility, 75);
        }

        // Risk level
        let riskLevel, riskLabel;
        if (credibility >= 65) { riskLevel = 'safe'; riskLabel = 'LOW RISK'; }
        else if (credibility >= 40) { riskLevel = 'medium'; riskLabel = 'MEDIUM RISK'; }
        else { riskLevel = 'high'; riskLabel = 'HIGH RISK'; }

        const riskColorMap = { safe: 'var(--safe)', medium: 'var(--warning)', high: 'var(--danger)' };
        const riskColor = riskColorMap[riskLevel];

        // --- XAI Explanations ---
        const xaiExplanations = [];

        if (propagandaFound.length > 0) {
            const examples = propagandaFound.flatMap(p => p.examples).slice(0, 4).map(e => `"${e}"`).join(', ');
            xaiExplanations.push({
                type: 'danger',
                title: `${propagandaFound.length} Propaganda Technique(s) Detected`,
                explanation: `Found techniques: ${propagandaFound.map(p => p.technique).join(', ')}. Matched phrases include: ${examples}. These are designed to manipulate emotions and bypass critical thinking.`
            });
        }
        if (clickbaitFound.length > 0) {
            xaiExplanations.push({
                type: 'danger',
                title: `${clickbaitFound.length} Clickbait Pattern(s) Detected`,
                explanation: `Patterns found: ${clickbaitFound.join(', ')}. Clickbait is designed to generate engagement rather than inform objectively.`
            });
        }
        if (biasFound.length > 0) {
            xaiExplanations.push({
                type: 'warning',
                title: `${biasFound.length} Media Bias Indicator(s)`,
                explanation: `Detected: ${biasFound.map(b => b.indicator).join(', ')}. The content may present a one-sided or emotionally charged perspective.`
            });
        }
        if (sentiment.sensationalCount > 0) {
            xaiExplanations.push({
                type: sentiment.sensationalCount >= 3 ? 'danger' : 'warning',
                title: `${sentiment.sensationalCount} Sensationalist Verb(s) Found`,
                explanation: `Loaded/sensational language detected (e.g., "slammed", "blasted", "erupted"). Professional journalism uses neutral verbs; sensationalist verbs are designed to provoke emotional reactions.`
            });
        }
        if (sentiment.absolutistCount > 3) {
            xaiExplanations.push({
                type: 'warning',
                title: `Absolutist Language Detected (${sentiment.absolutistCount} instances)`,
                explanation: `Words like "always", "never", "every", "nothing" reflect black-and-white thinking. Credible reporting acknowledges nuance and uncertainty.`
            });
        }
        if (sentiment.opinionCount > 2) {
            xaiExplanations.push({
                type: 'warning',
                title: `${sentiment.opinionCount} Opinion Marker(s) Found`,
                explanation: `Subjective phrases like "clearly", "obviously", or "arguably" indicate opinion rather than factual reporting. These shift content from news to commentary.`
            });
        }
        if (sentiment.label === 'Negative' && sentiment.emotionality > 0.03) {
            xaiExplanations.push({
                type: 'warning',
                title: 'Highly Emotional / Negative Tone',
                explanation: `Sentiment is ${sentiment.label} (score: ${sentiment.score}). Found ${sentiment.neg} negative, ${sentiment.anger} anger, and ${sentiment.fear} fear words. Credible journalism typically uses a neutral tone.`
            });
        }
        if (surface.allCaps > 1) {
            xaiExplanations.push({
                type: 'warning',
                title: `Excessive ALL-CAPS Usage (${surface.allCaps} words)`,
                explanation: `Words in ALL CAPS: ${surface.allCapsWords.join(', ')}. This is a common tactic to simulate urgency or importance and is atypical of professional reporting.`
            });
        }
        if (surface.exclamations > 2) {
            xaiExplanations.push({
                type: 'warning',
                title: `High Exclamation Mark Usage (${surface.exclamations})`,
                explanation: `${surface.exclamations} exclamation marks detected. Professional news writing rarely uses exclamation marks, as they convey emotional bias.`
            });
        }
        if (inputType === 'image' && pillar3.analyzed) {
            xaiExplanations.push({
                type: pillar3.isLikelyAI ? 'danger' : 'safe',
                title: pillar3.isLikelyAI ? 'Image Likely AI-Generated' : 'Image Appears Authentic',
                explanation: pillar3.isLikelyAI
                    ? `AI score: ${pillar3.aiGeneratedScore}%. The image shows patterns consistent with AI generation: uniform noise, smooth gradients, and atypical edge distribution.`
                    : `AI score: ${pillar3.aiGeneratedScore}%. The image exhibits natural noise patterns, organic edge detail, and camera-consistent characteristics.`
            });
        }
        if (credibilityFound.length > 0) {
            xaiExplanations.push({
                type: 'safe',
                title: `${credibilityFound.length} Credibility Signal(s) Found`,
                explanation: `Detected: ${credibilityFound.join(', ')}. These are strong indicators of well-sourced, verifiable content.`
            });
        }
        if (surface.quotedSegments > 0) {
            xaiExplanations.push({
                type: 'safe',
                title: `${surface.quotedSegments} Direct Quote(s) Detected`,
                explanation: `Direct quotes indicate the article sources statements from identifiable individuals, which is a marker of credible journalism.`
            });
        }
        if (entities.length > 2) {
            const namedList = entities.slice(0, 4).map(e => `${e.text} (${e.type})`).join(', ');
            xaiExplanations.push({
                type: 'safe',
                title: `${entities.length} Named Entities Identified`,
                explanation: `Found: ${namedList}. Specific attribution of sources, people, and institutions increases credibility.`
            });
        }
        if (xaiExplanations.length === 0) {
            xaiExplanations.push({
                type: 'safe',
                title: 'No Major Red Flags Detected',
                explanation: 'The content does not exhibit strong propaganda, bias, or clickbait characteristics based on our NLP analysis.'
            });
        }

        // --- Feature Importance (SHAP-style) ---
        const featureImportance = [
            { name: 'Propaganda Techniques', value: propagandaScore, direction: 'positive', impact: +(propagandaScore * 0.28).toFixed(1) },
            { name: 'Clickbait Patterns', value: clickbaitScore, direction: 'positive', impact: +(clickbaitScore * 0.18).toFixed(1) },
            { name: 'Media Bias Signals', value: biasScore, direction: 'positive', impact: +(biasScore * 0.12).toFixed(1) },
            { name: 'Emotional Intensity', value: Math.round(sentiment.emotionality * 100), direction: 'positive', impact: +(sentiment.emotionality * 150).toFixed(1) },
            { name: 'Sensational Language', value: Math.min(sentiment.sensationalCount * 15, 100), direction: 'positive', impact: +(Math.min(sentiment.sensationalCount * 3, 25)).toFixed(1) },
            { name: 'Absolutist Language', value: Math.min(sentiment.absolutistCount * 8, 100), direction: 'positive', impact: +(Math.min(sentiment.absolutistCount * 2, 20)).toFixed(1) },
            { name: 'Opinion Markers', value: Math.min(sentiment.opinionCount * 12, 100), direction: 'positive', impact: +(Math.min(sentiment.opinionCount * 2, 15)).toFixed(1) },
            { name: 'ALL CAPS / Punctuation', value: Math.min(surface.allCaps * 10 + surface.exclamations * 5, 100), direction: 'positive', impact: +(Math.min(surface.allCaps * 4, 30) + Math.min(surface.exclamations * 3, 20)).toFixed(1) },
            { name: 'Credibility Sources', value: credibilityScore, direction: 'negative', impact: +(credibilityScore * 0.40).toFixed(1) },
            { name: 'Named Entities', value: Math.min(entities.length * 10, 100), direction: 'negative', impact: +(Math.min(entities.length * 3, 25)).toFixed(1) },
            { name: 'Direct Quotes', value: Math.min(surface.quotedSegments * 20, 100), direction: 'negative', impact: +(Math.min(surface.quotedSegments * 5, 20)).toFixed(1) },
            { name: 'Readability Grade', value: Math.min(Math.round(readabilityGrade / 16 * 100), 100), direction: 'negative', impact: +(Math.min(readabilityGrade / 16 * 40, 40)).toFixed(1) },
        ];

        if (inputType === 'image' && pillar3.analyzed) {
            featureImportance.push({
                name: 'AI Image Score', value: pillar3.aiGeneratedScore,
                direction: pillar3.isLikelyAI ? 'positive' : 'negative',
                impact: +(pillar3.aiGeneratedScore * 0.3).toFixed(1)
            });
        }

        featureImportance.sort((a, b) => b.impact - a.impact);

        const pillar4 = { credibility, riskLevel, riskLabel, riskColor, xaiExplanations, featureImportance };

        // Verdict
        let verdictTitle, verdictSummary;
        if (riskLevel === 'high') {
            verdictTitle = 'Likely Unreliable — Multiple Red Flags Detected';
            verdictSummary = 'This content exhibits strong indicators of propaganda, misinformation, or manipulation. Cross-verify with trusted sources before sharing.';
        } else if (riskLevel === 'medium') {
            verdictTitle = 'Uncertain — Mixed Signals Detected';
            verdictSummary = 'This content shows some bias or emotional manipulation but also has some credible elements. Verify key claims independently.';
        } else {
            verdictTitle = 'Likely Credible — Strong Authenticity Signals';
            verdictSummary = 'This content demonstrates characteristics of well-sourced, professional reporting with proper attribution.';
        }

        return {
            pillar1, pillar2, pillar3, pillar4,
            verdictTitle, verdictSummary, detectedLang,
            timestamp: new Date().toISOString(),
            inputText: text.substring(0, 300)
        };
    }

    // ==================== UI CONTROLLER ====================

    function toast(msg, type = 'info') {
        const icons = { success: 'bx-check-circle', error: 'bx-error-circle', info: 'bx-info-circle' };
        const el = document.createElement('div');
        el.className = `toast ${type}`;
        el.innerHTML = `<i class='bx ${icons[type] || icons.info}'></i><span>${msg}</span><button onclick="this.parentElement.remove()"><i class='bx bx-x'></i></button>`;
        $('#toastContainer').appendChild(el);
        setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 300); }, 4500);
    }

    // --- Page Navigation ---
    const landingPage = $('#landingPage');
    const dashboardPage = $('#dashboardPage');

    function showDashboard() { landingPage.classList.add('hidden'); dashboardPage.classList.add('active'); window.scrollTo(0, 0); }
    function showLanding() { dashboardPage.classList.remove('active'); landingPage.classList.remove('hidden'); window.scrollTo(0, 0); }

    $('#goToDashboard').onclick = showDashboard;
    $('#heroLaunchBtn').onclick = showDashboard;
    $('#launchDemoBtn').onclick = showDashboard;
    $('#backToLanding').onclick = showLanding;

    // --- Dashboard Nav ---
    const dashSections = {
        analyze: { el: $('#sectionAnalyze'), title: 'Analyze Content' },
        results: { el: $('#sectionResults'), title: 'Analysis Results' },
        history: { el: $('#sectionHistory'), title: 'Analysis History' },
        extension: { el: $('#sectionExtension'), title: 'Browser Extension' }
    };

    $$('.nav-item').forEach(link => {
        link.onclick = e => {
            e.preventDefault();
            switchSection(link.dataset.section);
            $('#sidebar').classList.remove('open');
            const overlay = $('.sidebar-overlay');
            if (overlay) overlay.remove();
        };
    });

    function switchSection(name) {
        $$('.nav-item').forEach(l => l.classList.remove('active'));
        const active = $(`.nav-item[data-section="${name}"]`);
        if (active) active.classList.add('active');
        Object.values(dashSections).forEach(s => s.el.classList.remove('active'));
        if (dashSections[name]) {
            dashSections[name].el.classList.add('active');
            $('#dashTitle').textContent = dashSections[name].title;
        }
        if (name === 'history') renderHistory();
    }

    // Mobile sidebar
    $('#topbarMenu').onclick = () => {
        $('#sidebar').classList.toggle('open');
        let overlay = $('.sidebar-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'sidebar-overlay active';
            overlay.onclick = () => { $('#sidebar').classList.remove('open'); overlay.remove(); };
            document.body.appendChild(overlay);
        } else { overlay.remove(); }
    };

    // Theme
    const savedTheme = localStorage.getItem('cm_theme');
    if (savedTheme === 'light') { document.documentElement.setAttribute('data-theme', 'light'); $('#themeBtn i').className = 'bx bx-sun'; }
    $('#themeBtn').onclick = () => {
        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        if (isLight) {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('cm_theme', 'dark');
            $('#themeBtn i').className = 'bx bx-moon';
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            localStorage.setItem('cm_theme', 'light');
            $('#themeBtn i').className = 'bx bx-sun';
        }
    };

    // Input tabs
    $$('.input-tab').forEach(tab => {
        tab.onclick = () => {
            $$('.input-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            $$('.tab-content').forEach(c => c.classList.remove('active'));
            const tabId = 'tab' + tab.dataset.tab.charAt(0).toUpperCase() + tab.dataset.tab.slice(1);
            $(`#${tabId}`).classList.add('active');
        };
    });

    // Char counter + lang detect
    $('#textInput').oninput = () => {
        const val = $('#textInput').value;
        $('#charCounter').textContent = val.length + ' characters';
        if (val.length > 10) {
            const lang = detectLanguage(val);
            const names = { en: '🇬🇧 English detected', ta: '🇮🇳 Tamil detected', hi: '🇮🇳 Hindi detected' };
            $('#detectedLang').textContent = names[lang] || '';
        } else {
            $('#detectedLang').textContent = '';
        }
    };

    // Image upload
    const imageUploadEl = $('#imageUpload');
    const imageInputEl = $('#imageInput');
    imageUploadEl.onclick = () => imageInputEl.click();
    imageInputEl.onchange = () => {
        const file = imageInputEl.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = e => {
            const img = new Image();
            img.onload = () => {
                // Draw to canvas and extract pixel data for analysis
                const canvas = document.createElement('canvas');
                const maxDim = 512; // Analyze at max 512px for performance
                let w = img.width, h = img.height;
                if (w > maxDim || h > maxDim) {
                    const scale = maxDim / Math.max(w, h);
                    w = Math.round(w * scale);
                    h = Math.round(h * scale);
                }
                canvas.width = w; canvas.height = h;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, w, h);
                uploadedImageData = ctx.getImageData(0, 0, w, h);
                // Show preview
                $('#previewImg').src = e.target.result;
                $('#imagePreview').classList.remove('hidden');
                imageUploadEl.classList.add('hidden');
                toast(`Image loaded (${img.width}×${img.height}px) — ready for analysis`, 'success');
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    };
    $('#removeImg').onclick = () => {
        imageInputEl.value = '';
        uploadedImageData = null;
        $('#imagePreview').classList.add('hidden');
        imageUploadEl.classList.remove('hidden');
    };

    // Sample buttons
    $$('.sample-btn').forEach(btn => {
        btn.onclick = () => {
            const sample = SAMPLES[btn.dataset.sample];
            if (sample) {
                $('#textInput').value = sample;
                $('#textInput').dispatchEvent(new Event('input'));
                $$('.input-tab').forEach(t => t.classList.remove('active'));
                $$('.input-tab')[0].classList.add('active');
                $$('.tab-content').forEach(c => c.classList.remove('active'));
                $('#tabText').classList.add('active');
                toast('Sample loaded — click "Run Multimodal Analysis"', 'info');
            }
        };
    });

    // Smooth scroll for landing page
    $$('.landing-page a[href^="#"]').forEach(a => {
        a.onclick = e => { e.preventDefault(); const t = document.querySelector(a.getAttribute('href')); if (t) t.scrollIntoView({ behavior: 'smooth' }); };
    });

    // ==================== ANALYZE BUTTON ====================
    $('#analyzeBtn').onclick = async () => {
        const activeTab = $('.input-tab.active').dataset.tab;
        let text = '';
        let inputType = 'text';
        let imageResult = null;

        if (activeTab === 'text') {
            text = $('#textInput').value.trim();
            if (text.length < 10) { toast('Please enter at least 10 characters for analysis', 'error'); return; }
        } else if (activeTab === 'url') {
            const url = $('#urlInput').value.trim();
            if (!url) { toast('Please enter a URL', 'error'); return; }
            text = `[URL: ${url}] In production, this would scrape the article content. For demo purposes, please use the Text tab and paste the article text directly.`;
            toast('URL fetch is a demo — use Text tab for accurate results', 'info');
        } else if (activeTab === 'image') {
            inputType = 'image';
            if (!uploadedImageData) { toast('Please upload an image first', 'error'); return; }
            text = '[Image uploaded for visual forensic analysis]';
        }

        // Show loading
        const overlay = $('#loadingOverlay');
        overlay.classList.remove('hidden');
        $('#analyzeBtn').disabled = true;

        const stepIds = ['ls1', 'ls2', 'ls3', 'ls4'];
        for (let i = 0; i < stepIds.length; i++) {
            if (i > 0) {
                $(`#${stepIds[i - 1]}`).classList.remove('active');
                $(`#${stepIds[i - 1]}`).classList.add('done');
                $(`#${stepIds[i - 1]} i`).className = 'bx bx-check-circle';
            }
            $(`#${stepIds[i]}`).classList.add('active');
            $(`#${stepIds[i]} i`).className = 'bx bx-loader-circle bx-spin';

            // Pillar 3 takes longer if image is present
            const delay = (i === 2 && inputType === 'image') ? 800 : 400 + Math.random() * 300;
            await sleep(delay);

            // Actually analyze image during Pillar 3 step
            if (i === 2 && inputType === 'image' && uploadedImageData) {
                imageResult = analyzeImage(uploadedImageData);
                imageResult = buildImageFindings(imageResult);
            }
        }
        $(`#${stepIds[3]}`).classList.remove('active');
        $(`#${stepIds[3]}`).classList.add('done');
        $(`#${stepIds[3]} i`).className = 'bx bx-check-circle';
        await sleep(200);

        // Run analysis
        const result = runFullAnalysis(text, inputType, imageResult);

        // Save history
        const entry = { id: Date.now(), ...result };
        // Don't store massive imageData in history
        if (entry.pillar3 && entry.pillar3.analyzed) {
            delete entry.pillar3.data; // cleanup
        }
        analysisHistory.unshift(entry);
        if (analysisHistory.length > 50) analysisHistory.pop();
        try { localStorage.setItem('cm_history', JSON.stringify(analysisHistory)); } catch (e) { /* quota exceeded */ }

        // Hide loading, reset steps
        overlay.classList.add('hidden');
        $('#analyzeBtn').disabled = false;
        stepIds.forEach((s, i) => {
            $(`#${s}`).className = 'loading-step' + (i === 0 ? ' active' : '');
            $(`#${s} i`).className = 'bx bx-loader-circle';
        });

        // Display & switch
        displayResults(result);
        switchSection('results');
        toast('Multimodal analysis complete!', 'success');
    };

    function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

    // ==================== DISPLAY RESULTS ====================
    function displayResults(r) {
        const p2 = r.pillar2, p3 = r.pillar3, p4 = r.pillar4;
        const colorMap = { safe: 'var(--safe)', medium: 'var(--warning)', high: 'var(--danger)' };

        // --- Score Ring ---
        const circumference = 2 * Math.PI * 88;
        const ringFill = $('#ringFill');
        ringFill.style.strokeDasharray = circumference;
        ringFill.style.strokeDashoffset = circumference;
        ringFill.style.stroke = colorMap[p4.riskLevel];
        setTimeout(() => { ringFill.style.strokeDashoffset = circumference * (1 - p4.credibility / 100); }, 100);

        animateNumber($('#scoreNumber'), 0, p4.credibility, 1200);

        // Risk badge
        const badge = $('#riskBadge');
        badge.className = `risk-badge ${p4.riskLevel}`;
        $('#riskLabel').textContent = p4.riskLabel;
        $('#verdictTitle').textContent = r.verdictTitle;
        $('#verdictSummary').textContent = r.verdictSummary;

        const langMap = { en: 'English', ta: 'Tamil', hi: 'Hindi' };

        // --- Pillar 1 ---
        $('#p1Status').textContent = '✓ Complete'; $('#p1Status').classList.add('done');
        $('#p1Body').innerHTML = `
            <div class="prc-item"><span class="prc-item-label">Word Count</span><span class="prc-item-value">${r.pillar1.wordCount}</span></div>
            <div class="prc-item"><span class="prc-item-label">Sentences</span><span class="prc-item-value">${r.pillar1.sentenceCount}</span></div>
            <div class="prc-item"><span class="prc-item-label">Avg Sentence Length</span><span class="prc-item-value">${r.pillar1.avgSentenceLength} words</span></div>
            <div class="prc-item"><span class="prc-item-label">Language</span><span class="prc-item-value safe">${langMap[r.detectedLang] || r.detectedLang}</span></div>
            <div class="prc-item"><span class="prc-item-label">Input Type</span><span class="prc-item-value">${r.pillar1.inputType.toUpperCase()}</span></div>
            <div class="prc-item"><span class="prc-item-label">Characters</span><span class="prc-item-value">${r.pillar1.charCount.toLocaleString()}</span></div>
        `;

        // --- Pillar 2 ---
        $('#p2Status').textContent = '✓ Complete'; $('#p2Status').classList.add('done');
        const mkBar = (label, score, threshold) => {
            const color = score > threshold ? 'var(--danger)' : score > threshold * 0.5 ? 'var(--warning)' : 'var(--safe)';
            return `<div class="prc-bar-row"><div class="prc-bar-label"><span>${label}</span><span style="color:${color}">${score}%</span></div><div class="prc-bar-track"><div class="prc-bar-fill" style="width:${score}%;background:${color}"></div></div></div>`;
        };

        let p2Html = mkBar('Propaganda Score', p2.propagandaScore, 40)
            + mkBar('Bias Score', p2.biasScore, 35)
            + mkBar('Clickbait Score', p2.clickbaitScore, 30)
            + mkBar('Credibility Signals', p2.credibilityScore, -1).replace('var(--safe)', 'var(--safe)')
            + `<div class="prc-item"><span class="prc-item-label">Sentiment</span><span class="prc-item-value ${p2.sentiment.label === 'Negative' ? 'danger' : p2.sentiment.label === 'Positive' ? 'safe' : ''}">${p2.sentiment.label} (${p2.sentiment.score})</span></div>`
            + `<div class="prc-item"><span class="prc-item-label">Emotion Breakdown</span><span class="prc-item-value">+${p2.sentiment.pos} / -${p2.sentiment.neg} / 😠${p2.sentiment.anger} / 😨${p2.sentiment.fear}</span></div>`
            + `<div class="prc-item"><span class="prc-item-label">Sensational Verbs</span><span class="prc-item-value ${p2.sentiment.sensationalCount > 2 ? 'warning' : ''}">${p2.sentiment.sensationalCount} found</span></div>`
            + `<div class="prc-item"><span class="prc-item-label">Absolutist Language</span><span class="prc-item-value ${p2.sentiment.absolutistCount > 3 ? 'warning' : ''}">${p2.sentiment.absolutistCount} instances</span></div>`
            + `<div class="prc-item"><span class="prc-item-label">Opinion Markers</span><span class="prc-item-value ${p2.sentiment.opinionCount > 2 ? 'warning' : ''}">${p2.sentiment.opinionCount} found</span></div>`
            + `<div class="prc-item"><span class="prc-item-label">Readability (FK Grade)</span><span class="prc-item-value">${p2.readabilityGrade}</span></div>`
            + `<div class="prc-item"><span class="prc-item-label">Named Entities</span><span class="prc-item-value">${p2.entities.length} found</span></div>`
            + `<div class="prc-item"><span class="prc-item-label">Direct Quotes</span><span class="prc-item-value">${p2.surface.quotedSegments} found</span></div>`
            + `<div class="prc-item"><span class="prc-item-label">ALL CAPS Words</span><span class="prc-item-value ${p2.surface.allCaps > 1 ? 'warning' : ''}">${p2.surface.allCaps}${p2.surface.allCapsWords.length > 0 ? ' (' + p2.surface.allCapsWords.join(', ') + ')' : ''}</span></div>`
            + `<div class="prc-item"><span class="prc-item-label">Exclamation Marks</span><span class="prc-item-value ${p2.surface.exclamations > 2 ? 'warning' : ''}">${p2.surface.exclamations}</span></div>`;

        if (p2.propagandaFound.length > 0) {
            p2Html += '<div class="prc-tags" style="margin-top:10px">';
            p2.propagandaFound.forEach(p => {
                const cls = p.severity === 'high' ? 'danger' : p.severity === 'medium' ? 'warning' : 'safe';
                p2Html += `<span class="prc-tag ${cls}"><i class='bx bx-error'></i> ${p.technique} (×${p.count})</span>`;
            });
            p2Html += '</div>';
        }
        if (p2.clickbaitFound.length > 0) {
            p2Html += '<div class="prc-tags" style="margin-top:6px">';
            p2.clickbaitFound.forEach(c => { p2Html += `<span class="prc-tag warning"><i class='bx bx-link'></i> ${c}</span>`; });
            p2Html += '</div>';
        }
        if (p2.entities.length > 0) {
            p2Html += '<div class="prc-tags" style="margin-top:6px">';
            p2.entities.slice(0, 8).forEach(e => { p2Html += `<span class="prc-tag safe"><i class='bx bx-user'></i> ${e.text} (${e.type})</span>`; });
            p2Html += '</div>';
        }
        $('#p2Body').innerHTML = p2Html;

        // --- Pillar 3 ---
        if (p3.analyzed) {
            $('#p3Status').textContent = '✓ Complete'; $('#p3Status').classList.add('done');
            const aiColor = p3.isLikelyAI ? 'var(--danger)' : 'var(--safe)';
            let p3Html = `
                <div class="prc-item" style="margin-bottom:12px"><span class="prc-item-label" style="font-size:14px;font-weight:700">Verdict</span><span class="prc-item-value" style="font-size:14px;color:${aiColor}">${p3.verdict}</span></div>
                ${mkBar('AI Generation Score', p3.aiGeneratedScore, 55)}
                ${mkBar('Noise Uniformity', p3.metrics.noiseUniformity, 60)}
                ${mkBar('Edge Smoothness', p3.metrics.edgeSmoothness, 55)}
                ${mkBar('Gradient Smoothness', p3.metrics.gradientSmoothness, 60)}
                ${mkBar('Color Correlation', p3.metrics.colorCorrelation, 50)}
                <div class="prc-item"><span class="prc-item-label">Resolution</span><span class="prc-item-value">${p3.details.resolution}</span></div>
                <div class="prc-item"><span class="prc-item-label">Total Pixels</span><span class="prc-item-value">${p3.details.totalPixels}</span></div>
                <div class="prc-item"><span class="prc-item-label">Noise Std Dev</span><span class="prc-item-value">${p3.details.noiseStdDev}</span></div>
                <div class="prc-item"><span class="prc-item-label">Edge Density</span><span class="prc-item-value">${p3.details.edgeDensity}</span></div>
            `;
            if (p3.findings.length > 0) {
                p3Html += '<div class="prc-tags" style="margin-top:10px">';
                p3.findings.forEach(f => { p3Html += `<span class="prc-tag ${f.type}">${f.text}</span>`; });
                p3Html += '</div>';
            }
            $('#p3Body').innerHTML = p3Html;
        } else {
            $('#p3Status').textContent = '— No Image';
            $('#p3Body').innerHTML = `<div class="prc-placeholder"><i class='bx bx-image' style="font-size:24px;display:block;margin-bottom:8px;opacity:0.3"></i>${p3.note}</div>`;
        }

        // --- Pillar 4 ---
        $('#p4Status').textContent = '✓ Complete'; $('#p4Status').classList.add('done');
        $('#p4Body').innerHTML = `
            <div class="prc-item"><span class="prc-item-label">Final Credibility</span><span class="prc-item-value" style="font-size:20px;font-weight:900;color:${colorMap[p4.riskLevel]}">${p4.credibility}/100</span></div>
            <div class="prc-item"><span class="prc-item-label">Risk Level</span><span class="prc-item-value ${p4.riskLevel === 'high' ? 'danger' : p4.riskLevel === 'medium' ? 'warning' : 'safe'}">${p4.riskLabel}</span></div>
            <div class="prc-item"><span class="prc-item-label">Fusion Method</span><span class="prc-item-value">Weighted Multi-Signal Aggregation</span></div>
            <div class="prc-item"><span class="prc-item-label">XAI Method</span><span class="prc-item-value">SHAP-style Feature Attribution</span></div>
            <div class="prc-item"><span class="prc-item-label">Explanations Generated</span><span class="prc-item-value">${p4.xaiExplanations.length}</span></div>
            <div class="prc-item"><span class="prc-item-label">Features Analyzed</span><span class="prc-item-value">${p4.featureImportance.length}</span></div>
        `;

        // --- XAI Card ---
        let xaiHtml = '';
        p4.xaiExplanations.forEach(x => {
            const icon = x.type === 'danger' ? 'bx-error' : x.type === 'warning' ? 'bx-error-alt' : 'bx-check-circle';
            xaiHtml += `<div class="xai-item"><div class="xai-icon ${x.type}"><i class='bx ${icon}'></i></div><div class="xai-text"><strong>${x.title}</strong><p>${x.explanation}</p></div></div>`;
        });
        $('#xaiCard').innerHTML = xaiHtml;

        // --- SHAP Bars ---
        const maxImpact = Math.max(...p4.featureImportance.map(f => +f.impact), 1);
        let shapHtml = '';
        p4.featureImportance.forEach(f => {
            const pct = Math.min(Math.round((+f.impact / maxImpact) * 100), 100);
            const cls = f.direction === 'positive' ? 'positive' : 'negative';
            shapHtml += `<div class="shap-bar-item"><span class="shap-label">${f.name}</span><div class="shap-track"><div class="shap-fill ${cls}" style="width:${pct}%">${f.value}%</div></div></div>`;
        });
        $('#shapBars').innerHTML = shapHtml;
    }

    function animateNumber(el, from, to, dur) {
        const start = performance.now();
        (function step(now) {
            const p = Math.min((now - start) / dur, 1);
            el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(step);
        })(start);
    }

    // ==================== HISTORY ====================
    function renderHistory() {
        const list = $('#historyList');
        if (analysisHistory.length === 0) {
            list.innerHTML = `<div class="empty-state"><i class='bx bx-ghost'></i><p>No analysis history yet</p><span>Run your first analysis to see results here</span></div>`;
            return;
        }
        list.innerHTML = '';
        analysisHistory.forEach(entry => {
            const risk = entry.pillar4.riskLevel;
            const el = document.createElement('div');
            el.className = 'history-item';
            el.innerHTML = `
                <div class="hist-dot ${risk}"></div>
                <div class="hist-info">
                    <div class="hist-text">${escHtml(entry.inputText)}</div>
                    <div class="hist-meta">
                        <span>${new Date(entry.timestamp).toLocaleDateString()}</span>
                        <span>${entry.pillar1.wordCount} words</span>
                        <span>${entry.pillar4.riskLabel}</span>
                    </div>
                </div>
                <span class="hist-score" style="color:${entry.pillar4.riskColor}">${entry.pillar4.credibility}%</span>
            `;
            el.onclick = () => { displayResults(entry); switchSection('results'); };
            list.appendChild(el);
        });
    }

    $('#clearHistBtn').onclick = () => {
        if (confirm('Clear all analysis history?')) {
            analysisHistory = [];
            localStorage.setItem('cm_history', '[]');
            renderHistory();
            toast('History cleared', 'info');
        }
    };

    function escHtml(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

})();
