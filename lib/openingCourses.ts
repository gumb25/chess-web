// Opening courses for the trainer: the ideas behind each opening, the plans
// for both sides, common mistakes, and annotated lines to study and practise.
// Every line is replayed by scripts/check-courses.mjs, which fails on an
// illegal move, a bad arrow square or a quiz without exactly one right answer.

export type Side = 'w' | 'b';

export interface QuizOption {
  text: string;
  correct?: boolean;
  /** Shown after the learner picks this option. */
  why: string;
}

/** A question about the position, asked before the learner plays this step's move. */
export interface Quiz {
  question: string;
  options: QuizOption[];
}

export interface Step {
  san: string;
  /** Why this move is played. */
  note: string;
  /** Idea arrows drawn after the move, as "e2e4". */
  arrows?: string[];
  quiz?: Quiz;
}

export interface Line {
  id: string;
  name: string;
  /** One sentence on what the line teaches. */
  goal: string;
  steps: Step[];
  /** The ideas to remember, shown at the end of the line. */
  takeaways: string[];
  /** Defaults to the course's side. */
  side?: Side;
}

export interface Course {
  id: string;
  name: string;
  eco: string;
  side: Side;
  level: 'Beginner' | 'Intermediate';
  tagline: string;
  overview: string;
  ideas: { title: string; text: string }[];
  structure: string;
  plans: { mine: string[]; theirs: string[] };
  pitfalls: { title: string; text: string }[];
  lines: Line[];
  /** Explorer opening names starting with this get a link to the course. */
  match?: string;
}

export const lineSide = (course: Course, line: Line): Side => line.side ?? course.side;

export const COURSES: Course[] = [
  /* ─────────────────────────────── Principles ─────────────────────────────── */
  {
    id: 'principles',
    name: 'Opening principles',
    eco: '—',
    side: 'w',
    level: 'Beginner',
    tagline: 'The rules every opening is built on.',
    overview:
      'Every good opening follows the same few rules: fight for the center, develop your pieces quickly, and get your king safe. Learn them here and every other course will make more sense, because each opening is just a different way of following them.',
    ideas: [
      { title: 'Fight for the center', text: 'Pawns and pieces on e4, d4, e5 and d5 control the most squares and give your pieces room. Even pieces that sit on the side, like a fianchettoed bishop, should aim at the center.' },
      { title: 'Develop knights and bishops first', text: 'Bring out the minor pieces before the queen and rooks. Knights usually come out before bishops, because their best squares (f3, c3, f6, c6) are clear early.' },
      { title: 'Castle early', text: 'The king is safest tucked behind pawns on the wing, and castling also brings a rook toward the center. Aim to castle within the first ten moves.' },
      { title: 'One move per piece', text: 'Moving the same piece twice in the opening, without a reason, hands your opponent a free tempo to develop.' },
      { title: 'Don’t bring the queen out early', text: 'An early queen gets chased by minor pieces, and every chase move gives your opponent development for free.' },
      { title: 'Connect the rooks', text: 'Once the minor pieces are out and the king has castled, the rooks see each other. Put them on open or half-open files.' },
      { title: 'Development beats material', text: 'Grabbing a pawn is fine when it costs nothing. Grabbing it while your pieces sit at home often loses to a fast attack.' },
    ],
    structure: 'No fixed structure. What matters is how many pieces each side has developed, who controls the center, and whose king is safe.',
    plans: {
      mine: ['Put a pawn in the center, then bring out the knights and bishops.', 'Castle, connect the rooks and open lines when you are ahead in development.'],
      theirs: ['When your opponent breaks the rules, punish it with fast development and threats that gain time.'],
    },
    pitfalls: [
      { title: 'Pawn-grabbing in the opening', text: 'Taking pawns while your pieces are undeveloped gives the opponent time to open lines toward your king.' },
      { title: 'Ignoring f7 and f2', text: 'Before castling, f7 (and f2 for White) is defended only by the king. Watch for Bc4 with Qh5 or Qf3 aimed at it.' },
      { title: 'Too many pawn moves', text: 'Moves like a3, h3 and a6 are sometimes useful, but too many of them leave your pieces at home.' },
    ],
    lines: [
      {
        id: 'early-queen',
        name: 'Punish the early queen',
        side: 'b',
        goal: 'Defend against the Scholar’s Mate idea, then use the queen’s exposure to develop with gain of time.',
        steps: [
          { san: 'e4', note: 'White takes the center.' },
          { san: 'e5', note: 'Take your share of the center and open lines for the queen and f8 bishop.' },
          { san: 'Qh5', note: 'An early queen. It attacks e5 and, with Bc4 next, f7.', arrows: ['h5f7', 'h5e5'] },
          { san: 'Nc6', note: 'Defend e5 while developing a piece. Never defend with a move that does nothing else when a developing move does the job.', arrows: ['c6e5'] },
          { san: 'Bc4', note: 'Now Qxf7 is mate. Black must cover f7 right away.', arrows: ['c4f7'] },
          {
            san: 'g6',
            note: 'Blocks the queen’s path to f7 and attacks it. Black will put the bishop on g7.',
            arrows: ['g6h5'],
            quiz: {
              question: 'White threatens Qxf7 mate. What is the best way to stop it?',
              options: [
                { text: 'g6, kicking the queen', correct: true, why: 'Right. It blocks the h5–f7 line and attacks the queen, so White has to spend another move on it.' },
                { text: 'Nf6, attacking the queen', why: 'Nf6?? doesn’t stop the threat: Qxf7 is mate right away. Always deal with the threat first.' },
                { text: 'Qf6, defending f7', why: 'It defends f7, but the queen blocks the g8 knight’s best square and becomes a target itself. g6 defends while gaining time.' },
              ],
            },
          },
          { san: 'Qf3', note: 'The queen keeps eyeing f7, so Black must watch that square again.', arrows: ['f3f7'] },
          { san: 'Nf6', note: 'Develops and blocks the f-file. The queen’s attack on f7 is over, and Black has two pieces out.', arrows: ['f6f3'] },
          { san: 'Ne2', note: 'White develops, but this knight is passive on e2 because the queen took its f3 square.' },
          { san: 'Bg7', note: 'The fianchetto bishop aims at the center and protects the king. Castling is next.' },
          { san: 'Nbc3', note: 'White develops the other knight.' },
          { san: 'd6', note: 'Supports e5 and opens the c8 bishop.' },
          { san: 'd3', note: 'White protects e4 and frees the c1 bishop.' },
          {
            san: 'Nd4',
            note: 'A tempo on the queen: the knight attacks it on f3 and lands on a strong central square.',
            arrows: ['d4f3', 'd4c2'],
            quiz: {
              question: 'White’s queen is on f3 in front of its own pieces. How can Black use that?',
              options: [
                { text: 'Nd4, developing toward the center with an attack on the queen', correct: true, why: 'Exactly. Each time the queen has to move, Black gains a free tempo.' },
                { text: 'Bg4, pinning the knight to the queen', why: 'Bg4 attacks the queen, but it simply takes the bishop: Qxg4. Count your defenders before you attack.' },
                { text: 'h6, to stop Bg5', why: 'A slow pawn move. When the opponent’s queen is exposed, use the time to develop with threats.' },
              ],
            },
          },
          { san: 'Nxd4', note: 'White trades the annoying knight.' },
          { san: 'exd4', note: 'Recapture. The pawn on d4 cramps White’s knight on c3.' },
          { san: 'Nd5', note: 'The knight jumps forward, but it can be traded off.' },
          { san: 'Nxd5', note: 'Trade it off.' },
          { san: 'Bxd5', note: 'White recaptures with the bishop.' },
          {
            san: 'O-O',
            note: 'Castle first! The rook now guards f7.',
            arrows: ['f8f7'],
            quiz: {
              question: 'Black would like to kick the bishop with ...c6. Is it safe?',
              options: [
                { text: 'No: White threatens Qxf7 mate, so castle first', correct: true, why: 'Right. The queen on f3 and bishop on d5 both hit f7. ...c6?? loses to Qxf7#. Castling puts a rook on f8 to guard it.' },
                { text: 'Yes: ...c6 wins time on the bishop', why: '...c6?? allows Qxf7 checkmate. Always check your opponent’s threats before playing your own idea.' },
                { text: 'Yes, but ...Qe7 first', why: 'The queen on e7 does guard f7, but it blocks the f8 bishop path and the e-file. Castling solves it while making the king safe.' },
              ],
            },
          },
          { san: 'O-O', note: 'White castles too.' },
          { san: 'c6', note: 'Now gain time on the bishop and take d5 away from it.' },
          { san: 'Bb3', note: 'The bishop retreats.' },
          { san: 'Be6', note: 'Black is fully developed and challenges the b3 bishop. The early queen achieved nothing.' },
        ],
        takeaways: [
          'Meet an early queen with developing moves that attack it.',
          'Always check for Qxf7 mate before you play your own idea.',
          'Each tempo the opponent spends moving the queen is a free developing move for you.',
        ],
      },
      {
        id: 'opera-game',
        name: 'Development beats material (Morphy, 1858)',
        side: 'w',
        goal: 'See how a lead in development turns into a winning attack, in one of the most famous games ever played.',
        steps: [
          { san: 'e4', note: 'Center pawn, opening lines for the queen and bishop.' },
          { san: 'e5', note: 'Black does the same.' },
          { san: 'Nf3', note: 'Develop with a threat on e5.' },
          { san: 'd6', note: 'The Philidor Defense: solid but passive.' },
          { san: 'd4', note: 'Hit the center while Black is passive.' },
          { san: 'Bg4', note: 'Black pins the knight, but will soon give up the bishop for it.' },
          { san: 'dxe5', note: 'Open the position. Black can’t keep the pawn and also keep the pin.' },
          { san: 'Bxf3', note: 'Black gives up the bishop pair to avoid losing a pawn.' },
          { san: 'Qxf3', note: 'The queen recaptures and is now active.' },
          { san: 'dxe5', note: 'Material is level, but White has the bishop pair and faster development.' },
          { san: 'Bc4', note: 'Develop with a threat: Qxf7 is mate.', arrows: ['c4f7', 'f3f7'] },
          { san: 'Nf6', note: 'Blocks the f-file and stops mate.' },
          {
            san: 'Qb3',
            note: 'A double attack: f7 and b7 are both hit.',
            arrows: ['b3b7', 'c4f7'],
            quiz: {
              question: 'Which weak points can White attack with one queen move?',
              options: [
                { text: 'f7 and b7, with Qb3', correct: true, why: 'Yes. From b3 the queen joins the bishop on f7 and hits b7 too. Black can’t cover both easily.' },
                { text: 'h7, with Qh3', why: 'No other White piece supports the queen on h7, and the f6 knight guards it. There’s no threat there.' },
                { text: 'e5, with Qe3', why: 'e5 is a target, but the queen would be easy to chase and Black isn’t forced to do anything.' },
              ],
            },
          },
          { san: 'Qe7', note: 'Defends f7, but blocks the f8 bishop. Black’s kingside pieces are now stuck.' },
          { san: 'Nc3', note: 'Morphy doesn’t take b7. He keeps developing, because Black’s position is getting worse by itself.' },
          { san: 'c6', note: 'Protects b7 by blocking. Black still has only two pieces out.' },
          { san: 'Bg5', note: 'Pins the f6 knight to the queen. Every White piece is joining the attack.', arrows: ['g5f6'] },
          { san: 'b5', note: 'Black tries to gain space and chase the bishop, but it weakens the king further.' },
          {
            san: 'Nxb5',
            note: 'A piece sacrifice to rip open the lines toward Black’s uncastled king.',
            quiz: {
              question: 'Black played ...b5 with the king still on e8. What do you do?',
              options: [
                { text: 'Sacrifice with Nxb5, opening lines at the king', correct: true, why: 'Right. Black’s rook, bishop and knight on the kingside are asleep, so opening lines now is worth a piece.' },
                { text: 'Retreat Bb3, keeping the bishop', why: 'Safe, but gives Black time to finish developing. A big lead in development fades if you don’t use it.' },
                { text: 'Trade on f6 first', why: 'Trading the pinning bishop releases the pressure. Keep the pin and open the lines.' },
              ],
            },
          },
          { san: 'cxb5', note: 'Black takes. Now the c-file and the a4–e8 diagonal are open.' },
          { san: 'Bxb5+', note: 'Check on the open diagonal.', arrows: ['b5e8'] },
          { san: 'Nbd7', note: 'Black blocks. The d7 knight is pinned to the king.' },
          { san: 'O-O-O', note: 'Castle long: the king gets safe and the rook lands on the d-file at once, piling on d7.', arrows: ['d1d7'] },
          { san: 'Rd8', note: 'Black defends d7 a third time.' },
          { san: 'Rxd7', note: 'Remove a defender: the d7 knight was holding everything together.' },
          { san: 'Rxd7', note: 'Black recaptures.' },
          { san: 'Rd1', note: 'The second rook joins the pin on d7.', arrows: ['d1d7'] },
          { san: 'Qe6', note: 'Black unpins, offering a queen trade.' },
          { san: 'Bxd7+', note: 'Take with check, clearing the way.' },
          { san: 'Nxd7', note: 'Forced.' },
          { san: 'Qb8+', note: 'A queen sacrifice! The knight must take, and then the d-file opens.', arrows: ['b3b8'] },
          { san: 'Nxb8', note: 'Forced.' },
          { san: 'Rd8#', note: 'Checkmate. Black’s king never castled and the kingside pieces never moved.' },
        ],
        takeaways: [
          'A lead in development is temporary: use it to open lines before the opponent catches up.',
          'Develop with threats so the opponent has to react instead of develop.',
          'Pins against an uncastled king are deadly once the files open.',
        ],
      },
    ],
  },

  /* ─────────────────────────────── Italian ─────────────────────────────── */
  {
    id: 'italian',
    match: 'Italian Game',
    name: 'Italian Game',
    eco: 'C50–C54',
    side: 'w',
    level: 'Beginner',
    tagline: 'Classical development with the bishop aimed at f7.',
    overview:
      'After 1.e4 e5 2.Nf3 Nc6 3.Bc4, White develops quickly and aims the bishop at f7, the square next to Black’s king that only the king defends. White then chooses between a direct plan (c3 and d4 to build a big center) and a slow, modern plan (d3, keep the tension, maneuver behind the lines). Both are played from beginner level to world championship matches.',
    ideas: [
      { title: 'The bishop targets f7', text: 'Bc4 points at f7. Many tactics, from Ng5 ideas to Qb3 batteries, come from this pressure.' },
      { title: 'c3 prepares d4', text: 'With c3, White can play d4 and recapture with the c-pawn, keeping two pawns in the center.' },
      { title: 'Or go slow with d3', text: 'The Giuoco Pianissimo keeps e4 solid and saves d4 for when it hurts most. The game is decided by maneuvering.' },
      { title: 'h3 against pins', text: 'h3 stops ...Bg4 pinning the f3 knight and ...Ng4 hitting f2.' },
      { title: 'The knight tour Nbd2–f1–g3', text: 'In slow lines the b1 knight travels to g3, where it eyes f5 and h5 and helps a kingside attack.' },
      { title: 'Keep the bishop', text: 'a4 or Bb3 gives the c4 bishop a retreat, so ...Na5 or ...b5 can’t trade it off with tempo.' },
    ],
    structure: 'Open e-pawn game. After c3 and d4 White often ends up with an isolated d-pawn (IQP); in slow lines the center stays closed with pawns on e4/d3 against e5/d6.',
    plans: {
      mine: ['Build a center with c3 and d4.', 'In slow lines: Re1, h3, Nbd2–f1–g3, then Nf5 or Nh5 and a kingside attack.', 'With an IQP: active pieces, Ne5 and rook lifts; avoid trading into an endgame.'],
      theirs: ['Break with ...d5 to free the position.', 'Trade White’s strong bishop with ...Be6 or ...Na5.', 'Retreat the c5 bishop to a7 to keep it.'],
    },
    pitfalls: [
      { title: 'Grabbing e5 after ...Nd4', text: '3...Nd4 is a trap: 4.Nxe5? Qg5! hits the knight and g2, and 5.Nxf7? Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3# is mate.' },
      { title: 'Pushing d4 too early', text: 'd4 without c3 lets Black trade and develop with tempo against White’s queen.' },
      { title: 'Allowing ...Bg4 pins', text: 'If Black pins the f3 knight and your queen can’t break it, play h3 early.' },
    ],
    lines: [
      {
        id: 'giuoco-piano',
        name: 'Giuoco Piano: the c3–d4 center',
        goal: 'Build the classic pawn center, and learn the isolated d-pawn position it leads to.',
        steps: [
          { san: 'e4', note: 'Take the center and open lines for the queen and the f1 bishop.' },
          { san: 'e5', note: 'Black claims an equal share of the center.' },
          { san: 'Nf3', note: 'Develop with a threat: the knight attacks e5.', arrows: ['f3e5'] },
          { san: 'Nc6', note: 'Black defends e5 by developing.' },
          { san: 'Bc4', note: 'The Italian bishop aims at f7, the square only Black’s king defends.', arrows: ['c4f7'] },
          { san: 'Bc5', note: 'Black mirrors, aiming at f2.', arrows: ['c5f2'] },
          {
            san: 'c3',
            note: 'Prepares d4. When d4 is played and Black takes, the c-pawn recaptures and White keeps two center pawns.',
            arrows: ['d2d4'],
            quiz: {
              question: 'What is the main point of c3 here?',
              options: [
                { text: 'To prepare d4 and build a big pawn center', correct: true, why: 'Right. c3 supports d4, so White can recapture with a pawn and keep e4 and d4 side by side.' },
                { text: 'To defend the e4 pawn', why: 'e4 isn’t attacked yet, and c3 doesn’t defend it anyway.' },
                { text: 'To make room for the c1 bishop', why: 'The c1 bishop is freed by moving the d-pawn, not the c-pawn.' },
              ],
            },
          },
          { san: 'Nf6', note: 'The most testing reply: Black counterattacks e4.', arrows: ['f6e4'] },
          { san: 'd4', note: 'The central break, played while Black’s king is still in the center.', arrows: ['d4c5'] },
          { san: 'exd4', note: 'Black takes, otherwise dxe5 or d5 would push the knight back.' },
          { san: 'cxd4', note: 'White now has the ideal center: pawns on e4 and d4.' },
          { san: 'Bb4+', note: 'The c5 bishop was attacked by d4, so it steps aside with check.' },
          { san: 'Bd2', note: 'The calm main line: block and offer a trade. (7.Nc3 is a sharp gambit.)' },
          { san: 'Bxd2+', note: 'Black trades, easing the pressure.' },
          { san: 'Nbxd2', note: 'Recapture with the knight so it develops and defends e4.', arrows: ['d2e4'] },
          { san: 'd5', note: 'The key freeing move: Black hits the center before e5 or d5 can cramp Black’s pieces.', arrows: ['d5e4'] },
          {
            san: 'exd5',
            note: 'Trade. Holding e4 isn’t possible, and taking keeps White’s pieces active.',
            quiz: {
              question: 'Black just played ...d5. Why is this move so important for Black?',
              options: [
                { text: 'It breaks up White’s center before it can advance', correct: true, why: 'Yes. ...d5 is Black’s freeing break in almost every e4–e5 opening. Without it, e5 would drive the f6 knight away.' },
                { text: 'It wins a pawn by force', why: 'No: White simply takes on d5 and the material stays level.' },
                { text: 'It prepares to castle queenside', why: '...d5 has nothing to do with castling. Black will castle short.' },
              ],
            },
          },
          { san: 'Nxd5', note: 'Black recaptures with a centralized knight.' },
          { san: 'Qb3', note: 'The queen lines up behind the bishop: pressure on d5 and b7.', arrows: ['b3d5', 'b3b7'] },
          { san: 'Nce7', note: 'Black defends d5 with a second knight.' },
          { san: 'O-O', note: 'King to safety. Now White can think about attacking.' },
          { san: 'O-O', note: 'Black castles too.' },
          { san: 'Rfe1', note: 'The rook takes the half-open e-file, eyeing e7 and supporting a knight on e5.', arrows: ['e1e7'] },
          { san: 'c6', note: 'Black solidifies d5. White has an isolated d-pawn: more space and activity, in return for a long-term weakness.' },
        ],
        takeaways: [
          'c3 and d4 build the center; ...d5 is Black’s freeing answer.',
          'The result is an isolated d-pawn for White: play actively with Ne5, rooks on the e-file and kingside threats.',
          'Avoid trading pieces with an isolated pawn: in an endgame the d4 pawn is just weak.',
        ],
      },
      {
        id: 'pianissimo',
        name: 'Giuoco Pianissimo: the slow d3 plan',
        goal: 'Play the modern slow setup and the classic knight maneuver to g3.',
        steps: [
          { san: 'e4', note: 'Center pawn.' },
          { san: 'e5', note: 'Symmetrical reply.' },
          { san: 'Nf3', note: 'Develop with an attack on e5.' },
          { san: 'Nc6', note: 'Defends e5.' },
          { san: 'Bc4', note: 'Aim at f7.' },
          { san: 'Bc5', note: 'Aim at f2.' },
          { san: 'c3', note: 'Keeps d4 possible and gives the queen b3 later.' },
          { san: 'Nf6', note: 'Black attacks e4.' },
          {
            san: 'd3',
            note: 'Solidly protects e4 and keeps d4 for later, when White’s pieces are ready.',
            quiz: {
              question: 'Why play the quiet d3 instead of d4?',
              options: [
                { text: 'To keep e4 solid and build up first, saving d4 for later', correct: true, why: 'Right. The Pianissimo avoids early simplification; d4 comes once every piece supports it.' },
                { text: 'Because d4 loses a pawn here', why: 'It doesn’t: d4 is the main alternative and leads to the line in the previous lesson.' },
                { text: 'To get ready for queenside castling', why: 'White almost always castles short in the Italian.' },
              ],
            },
          },
          { san: 'd6', note: 'Black also plays solidly, supporting e5.' },
          { san: 'O-O', note: 'In slow positions, get the king safe first.' },
          { san: 'a6', note: 'Prepares ...Ba7, where the bishop can’t be hit by d4 or b4.' },
          { san: 'a4', note: 'Gains queenside space and stops ...b5 chasing the c4 bishop.', arrows: ['a4b5'] },
          { san: 'Ba7', note: 'The bishop tucks away and still eyes f2.', arrows: ['a7f2'] },
          { san: 'Re1', note: 'Supports e4 and clears f1 for the knight tour.' },
          { san: 'O-O', note: 'Black castles.' },
          {
            san: 'h3',
            note: 'A key prophylactic move: no ...Bg4 pin and no ...Ng4 hitting f2.',
            arrows: ['h3g4'],
            quiz: {
              question: 'What does h3 prevent?',
              options: [
                { text: '...Bg4, pinning the knight, and ...Ng4', correct: true, why: 'Yes. With the knight free from pins, White can maneuver calmly.' },
                { text: 'The central break ...d5', why: 'h3 doesn’t touch d5. White stops ...d5 with pieces aimed at it.' },
                { text: 'Queenside expansion with ...b5', why: 'That was a4’s job.' },
              ],
            },
          },
          { san: 'h6', note: 'Black copies the idea: no Bg5 pin.' },
          { san: 'Nbd2', note: 'The knight tour begins: d2, f1, g3.', arrows: ['d2f1', 'f1g3'] },
          { san: 'Re8', note: 'Black supports e5.' },
          { san: 'Nf1', note: 'The knight continues toward g3.' },
          { san: 'Be6', note: 'Black offers to trade White’s strong Italian bishop.' },
          { san: 'Bxe6', note: 'White trades first and pulls Black’s rook to e6.' },
          { san: 'Rxe6', note: 'Black recaptures.' },
          { san: 'Ng3', note: 'The knight has arrived. It eyes f5 and h5, and d4 is still in reserve.', arrows: ['g3f5', 'g3h5'] },
        ],
        takeaways: [
          'In slow Italians, castle, play Re1 and h3, then reroute the b1 knight to g3.',
          'a4 keeps the bishop safe from ...b5; ...a6 and ...Ba7 does the same for Black.',
          'Keep d4 in reserve: play it when your pieces support it.',
        ],
      },
      {
        id: 'blackburne-shilling',
        name: 'Trap alert: 3...Nd4',
        goal: 'Avoid the most famous Italian trap and punish the time it wastes.',
        steps: [
          { san: 'e4', note: 'Center pawn.' },
          { san: 'e5', note: 'Symmetrical reply.' },
          { san: 'Nf3', note: 'Attack e5.' },
          { san: 'Nc6', note: 'Defend e5.' },
          { san: 'Bc4', note: 'The Italian bishop.' },
          { san: 'Nd4', note: 'Bait: Black moves the same knight again and leaves e5 hanging.' },
          {
            san: 'Nxd4',
            note: 'Trade off the knight. (Castling is also good.) Just don’t take on e5.',
            quiz: {
              question: 'Black left e5 undefended. What should White do?',
              options: [
                { text: 'Trade knights with Nxd4 and keep developing', correct: true, why: 'Right. Black has moved one knight twice and it’s now gone, so White is clearly ahead in development.' },
                { text: 'Take the pawn with Nxe5', why: 'That’s the trap: 4...Qg5! attacks e5 and g2, and 5.Nxf7? Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3# is mate.' },
                { text: 'Attack f7 with Ng5', why: '4.Ng5?? Qxg5: with e7 empty, the d8 queen sees g5.' },
              ],
            },
          },
          { san: 'exd4', note: 'Black recaptures with the pawn.' },
          { san: 'c3', note: 'Strike at d4 at once, opening lines while Black is behind.' },
          { san: 'dxc3', note: 'Black takes.' },
          { san: 'Nxc3', note: 'White recaptures and develops a piece at the same time.' },
          { san: 'd6', note: 'Black opens the c8 bishop.' },
          { san: 'd4', note: 'Two pawns in the center, every piece ready to come out.' },
          { san: 'Nf6', note: 'Black finally develops a kingside piece.' },
          { san: 'O-O', note: 'King safe. White has a big center and an easy game.' },
          { san: 'Be7', note: 'Black still has to catch up.' },
        ],
        takeaways: [
          'If a pawn looks free, check what the opponent’s queen can do next.',
          'Moving one piece twice in the opening usually means you can win time.',
          'Answer bad moves with fast development, not greed.',
        ],
      },
    ],
  },

  /* ─────────────────────────────── London ─────────────────────────────── */
  {
    id: 'london',
    match: 'London System',
    name: 'London System',
    eco: 'D02',
    side: 'w',
    level: 'Beginner',
    tagline: 'One solid setup against almost anything.',
    overview:
      'The London is a system: White plays d4, Bf4, e3, Nf3, c3, Nbd2 and Bd3 against nearly every Black setup. Because the plans repeat, you can learn it fast and focus on ideas instead of theory. The pawn triangle c3–d4–e3 is hard to break, and from there White often builds a kingside attack with Ne5 and f4.',
    ideas: [
      { title: 'Bishop out before e3', text: 'Bf4 comes before e3, so the dark-squared bishop ends up outside the pawn chain instead of buried on c1.' },
      { title: 'The pyramid', text: 'Pawns on c3, d4 and e3 make a rock-solid base that Black’s ...c5 can’t easily break.' },
      { title: 'Ne5 and f4', text: 'The f3 knight jumps to e5, and f4 cements it there. Then Qf3, Rf3–h3 or g4 start an attack.' },
      { title: 'Bd3 aims at h7', text: 'The light-squared bishop on d3 points straight at Black’s castled king.' },
      { title: 'Keep the bishop with Bg3', text: 'When Black offers ...Bd6, retreat to g3. If Black takes, hxg3 opens the h-file for your rook.' },
      { title: 'Watch b2', text: 'With the c1 bishop gone, b2 is loose. Meet ...Qb6 with Qb3 or Qc2 ideas.' },
    ],
    structure: 'White’s pyramid c3–d4–e3 against Black’s d5. Black usually plays ...c5 and ...e6; the e5 square is White’s favorite outpost.',
    plans: {
      mine: ['Set up Bf4, e3, Nf3, c3, Nbd2, Bd3 and castle.', 'Ne5 and f4, then attack the king with Qf3, Rf3–h3 or g4–g5.', 'Against ...c4 pawn chains, break with b3 or e4.'],
      theirs: ['...c5 and ...Nc6 to pressure d4.', '...Qb6 to hit b2.', '...Bd6 to trade the London bishop, or ...Nh5 to hunt it.'],
    },
    pitfalls: [
      { title: 'Forgetting b2', text: 'After Bf4 the b2 pawn has no defender. Against an early ...Qb6, use Qb3, Qc1 or Nc3 rather than leaving it.' },
      { title: 'Letting ...Nh5 trap the bishop', text: 'If ...Nh5 attacks the f4 bishop, make sure it has h2 or g3. An early h3 gives it a home.' },
      { title: 'Playing on autopilot', text: 'The setup is fixed, but the timing of e4, Ne5 and the attack depends on what Black does.' },
    ],
    lines: [
      {
        id: 'london-main',
        name: 'Main setup and the Ne5 attack',
        goal: 'Build the full London setup and start the classic kingside attack.',
        steps: [
          { san: 'd4', note: 'Claim the center with the queen’s pawn.' },
          { san: 'd5', note: 'Black does the same.' },
          {
            san: 'Bf4',
            note: 'The London’s signature: the bishop comes out before e3 locks it in.',
            quiz: {
              question: 'Why does the bishop come out before e3?',
              options: [
                { text: 'After e3, the c1 bishop would be stuck behind its own pawns', correct: true, why: 'Exactly. The whole point of the London is to have this bishop outside the pawn chain.' },
                { text: 'To attack c7 and win a pawn', why: 'c7 is defended by the queen. The bishop is there for long-term activity.' },
                { text: 'To get ready to castle queenside', why: 'White almost always castles short in the London.' },
              ],
            },
          },
          { san: 'Nf6', note: 'Black develops.' },
          { san: 'e3', note: 'Opens the f1 bishop and supports d4.' },
          { san: 'e6', note: 'Black opens the dark-squared bishop.' },
          { san: 'Nf3', note: 'Develop, and get ready for Ne5 later.' },
          { san: 'c5', note: 'Black’s main plan: hit d4, the base of White’s setup.', arrows: ['c5d4'] },
          { san: 'c3', note: 'Completes the pyramid c3–d4–e3. Solid as a rock.' },
          { san: 'Nc6', note: 'More pressure on d4.' },
          { san: 'Nbd2', note: 'The knight goes to d2, not c3, because c3 belongs to the pawn. From d2 it supports e4 and f3.' },
          { san: 'Bd6', note: 'Black offers to trade off the London bishop.' },
          {
            san: 'Bg3',
            note: 'Keep the bishop. If ...Bxg3 hxg3, the h-file opens toward Black’s king.',
            quiz: {
              question: 'Black challenges the bishop with ...Bd6. What’s the typical answer?',
              options: [
                { text: 'Bg3: if Black trades, hxg3 opens the h-file', correct: true, why: 'Yes. The trade would hand White a half-open h-file for the h1 rook.' },
                { text: 'Bxd6, taking first', why: 'This trades off White’s best piece and helps Black develop with ...Qxd6.' },
                { text: 'Ne5, ignoring it', why: 'After ...Bxf4 exf4 White’s structure is damaged and the plan is gone.' },
              ],
            },
          },
          { san: 'O-O', note: 'Black castles.' },
          { san: 'Bd3', note: 'The bishop aims at h7, Black’s king’s shelter.', arrows: ['d3h7'] },
          { san: 'b6', note: 'Black prepares ...Bb7 to fight for e4.' },
          { san: 'Ne5', note: 'The outpost. The knight is supported by d4 and no Black pawn can chase it.', arrows: ['e5c6', 'e5f7'] },
          { san: 'Bb7', note: 'Black develops toward e4.' },
          { san: 'f4', note: 'Cements the knight. Next: Qf3, castle, and Rf3–h3 or g4 to attack.', arrows: ['d1f3', 'g2g4'] },
        ],
        takeaways: [
          'Bf4 before e3; then c3, Nbd2, Bd3 and castle.',
          'Meet ...Bd6 with Bg3: a trade opens the h-file.',
          'Ne5 + f4 is the attacking setup, with Qf3 and Rf3–h3 to follow.',
        ],
      },
      {
        id: 'london-qb6',
        name: 'Handling the early ...Qb6',
        goal: 'Deal with Black’s most annoying try against the London: pressure on b2.',
        steps: [
          { san: 'd4', note: 'Center pawn.' },
          { san: 'd5', note: 'Black mirrors.' },
          { san: 'Bf4', note: 'The London bishop.' },
          { san: 'Nf6', note: 'Develop.' },
          { san: 'e3', note: 'Support d4.' },
          { san: 'c5', note: 'Black goes for d4 at once.' },
          { san: 'c3', note: 'Pyramid first. c3 also gives the queen b3 if Black’s queen comes to b6.' },
          { san: 'Qb6', note: 'The queen hits b2, which the f4 bishop left behind.', arrows: ['b6b2'] },
          {
            san: 'Qb3',
            note: 'Meet it head-on. If Black trades, axb3 gives White a half-open a-file.',
            arrows: ['b3b6'],
            quiz: {
              question: 'Black attacks b2. What is the best way to deal with it?',
              options: [
                { text: 'Qb3, defending and offering a trade', correct: true, why: 'Right. After ...Qxb3 axb3 White’s rook gets the a-file and the pawn structure is fine.' },
                { text: 'b3, defending the pawn', why: 'b3 leaves c3 weak and loosens the queenside. Defending with the queen is cleaner.' },
                { text: 'Ignore it and play Nf3', why: 'After ...Qxb2 White must prove compensation. In the London, simply defend.' },
              ],
            },
          },
          { san: 'c4', note: 'Black gains space and kicks the queen.' },
          { san: 'Qc2', note: 'The queen retreats, eyeing h7.' },
          { san: 'Nc6', note: 'Black develops. Note that ...Bf5? would just lose the bishop to Qxf5.' },
          { san: 'Nd2', note: 'Develop. From d2 the knight supports the e4 break and keeps f3 for the other knight.' },
          { san: 'Bg4', note: 'The light bishop comes out before ...e6, on a square the queen doesn’t hit.' },
          { san: 'Ngf3', note: 'The second knight comes out.' },
          { san: 'e6', note: 'Black opens the f8 bishop.' },
          { san: 'Be2', note: 'With ...c4 played, the bishop has no good diagonal toward h7, so it develops modestly and breaks the pin.' },
          { san: 'Be7', note: 'Black gets ready to castle.' },
          {
            san: 'O-O',
            note: 'King safe. White’s plan now is b3 or e4 to attack Black’s c4–d5 chain.',
            quiz: {
              question: 'Black’s pawns sit on c4 and d5. How does White open the position?',
              options: [
                { text: 'With b3 or e4, attacking the pawn chain', correct: true, why: 'Yes. b3 hits the front of the chain at c4, and e4 hits d5. Both open lines for White’s pieces.' },
                { text: 'With a kingside pawn storm, g4–g5', why: 'Possible later, but the c4 chain gives Black queenside space. Deal with it first.' },
                { text: 'Keep everything closed and wait', why: 'Then Black expands with ...b5–b4 and gets the initiative on the queenside.' },
              ],
            },
          },
        ],
        takeaways: [
          'After Bf4, b2 is loose: meet ...Qb6 with Qb3.',
          'If Black locks the queenside with ...c4, break with b3 or e4.',
          'Calm piece retreats are fine as long as the setup stays solid.',
        ],
      },
    ],
  },

  /* ─────────────────────────── Queen's Gambit ─────────────────────────── */
  {
    id: 'queens-gambit',
    match: "Queen's Gambit",
    name: 'Queen’s Gambit',
    eco: 'D30–D69',
    side: 'w',
    level: 'Intermediate',
    tagline: 'Pressure on d5 and the minority attack.',
    overview:
      'After 1.d4 d5 2.c4, White offers a wing pawn to pull Black’s d-pawn away from the center. It isn’t a real gambit: if Black takes, White gets the pawn back or a big center. Most players decline with 2...e6, a rock-solid setup whose one problem is the light-squared bishop locked in on c8. White plays for pressure on d5, the c-file, and in the Exchange Variation the famous minority attack.',
    ideas: [
      { title: 'Pressure on d5', text: 'c4, Nc3, Bg5 (pinning the defender on f6) and Rc1 all aim at d5 and the c-file.' },
      { title: 'Black’s bad bishop', text: 'With pawns on e6 and d5, the c8 bishop has no diagonal. Black’s main task is to free it with ...e5, ...c5 or ...b6 and ...Bb7.' },
      { title: 'The waiting game', text: 'Black often takes ...dxc4 only after White plays Bd3, so the bishop has to move twice.' },
      { title: 'Freeing by trades', text: 'Capablanca’s maneuver ...Nd5 trades pieces to ease the cramp before ...e5.' },
      { title: 'Minority attack', text: 'In the Exchange Variation, White pushes b4–b5 with two pawns against three to leave Black with a weak pawn on c6 or d5.' },
      { title: 'The e4 square', text: 'Black wants a knight on e4; White uses Qc2 and Bd3 to control it.' },
    ],
    structure: 'QGD: White’s d4 and c4 against Black’s d5 and e6. Exchange Variation: the Carlsbad structure (White a2, b2, d4, e3; Black a7, b7, c6, d5) with a half-open c-file for White and e-file for Black.',
    plans: {
      mine: ['Develop with Nc3, Bg5, e3, Nf3, Rc1 and Bd3.', 'In the Carlsbad, play Rb1, b4, a4 and b5: the minority attack.', 'Control e4 with Qc2 and Bd3.'],
      theirs: ['Free the game with ...Nd5 trades and ...e5 or ...c5.', 'In the Carlsbad, attack on the kingside with ...Ne4 and ...Ng6.', 'Develop the c8 bishop actively before it gets stuck.'],
    },
    pitfalls: [
      { title: 'Defending the c4 pawn with b3', text: 'After 2...dxc4, don’t defend with b3. Play e3 or e4 and take back with the bishop.' },
      { title: 'Letting Black break free', text: 'If Black gets ...e5 or ...c5 in comfortably, the position is equal. Time your moves to make those breaks costly.' },
      { title: 'Elephant trap', text: 'After 4.Bg5 Nbd7 5.cxd5 exd5, grabbing 6.Nxd5?? loses a piece: 6...Nxd5! 7.Bxd8 Bb4+ 8.Qd2 Bxd2+ 9.Kxd2 Kxd8.' },
    ],
    lines: [
      {
        id: 'qgd-orthodox',
        name: 'Orthodox QGD: Capablanca’s freeing plan',
        goal: 'Learn White’s classical setup and how Black frees the position.',
        steps: [
          {
            san: 'd4',
            note: 'Center pawn.',
          },
          { san: 'd5', note: 'Black meets it.' },
          {
            san: 'c4',
            note: 'The Queen’s Gambit: a wing pawn challenges d5.',
            arrows: ['c4d5'],
            quiz: {
              question: 'Is the c4 pawn really a gift if Black takes it?',
              options: [
                { text: 'No: White can win it back or get a big center with e4', correct: true, why: 'Right. After ...dxc4, e3 and Bxc4 or e4 wins it back. Black can’t hold it with ...b5 without losing material.' },
                { text: 'Yes, White gives a pawn for an attack', why: 'This is not a true gambit. Black can’t keep the extra pawn safely.' },
                { text: 'Yes, but it opens the a-file', why: 'The a-file has nothing to do with it.' },
              ],
            },
          },
          { san: 'e6', note: 'Declined: Black supports d5 but blocks the c8 bishop.' },
          { san: 'Nc3', note: 'Another attacker on d5.' },
          { san: 'Nf6', note: 'Defend d5 again.' },
          { san: 'Bg5', note: 'Pin the f6 knight, which defends d5.', arrows: ['g5d8'] },
          { san: 'Be7', note: 'Break the pin.' },
          { san: 'e3', note: 'Solid, opening the f1 bishop.' },
          { san: 'O-O', note: 'Black castles.' },
          { san: 'Nf3', note: 'Develop.' },
          { san: 'Nbd7', note: 'Supports ...c5 or ...e5 later.' },
          { san: 'Rc1', note: 'Rook to the c-file before it opens: typical QG strategy.', arrows: ['c1c7'] },
          { san: 'c6', note: 'Black firms up d5.' },
          { san: 'Bd3', note: 'Develop, aiming at h7.' },
          { san: 'dxc4', note: 'Black takes now so the bishop must move twice.' },
          { san: 'Bxc4', note: 'Recapture.' },
          { san: 'Nd5', note: 'Capablanca’s idea: trade pieces to free the cramped position.' },
          { san: 'Bxe7', note: 'Trade bishops.' },
          { san: 'Qxe7', note: 'Recapture.' },
          {
            san: 'O-O',
            note: 'Castle.',
            quiz: {
              question: 'In the Queen’s Gambit Declined, what is Black’s biggest problem piece?',
              options: [
                { text: 'The c8 bishop, locked in by e6', correct: true, why: 'Yes. Almost all of Black’s plans (...e5, ...c5, ...b6) aim to free that bishop.' },
                { text: 'The king, which is unsafe', why: 'Black’s king is very safe here. The trouble is space and the c8 bishop.' },
                { text: 'The f8 rook', why: 'The rook is fine and will find a file soon.' },
              ],
            },
          },
          { san: 'Nxc3', note: 'Another trade.' },
          { san: 'Rxc3', note: 'The rook recaptures, staying on the c-file.' },
          { san: 'e5', note: 'The freeing break. The c8 bishop finally has a diagonal.', arrows: ['c8g4'] },
        ],
        takeaways: [
          'White builds pressure with Nc3, Bg5 and Rc1.',
          'Black frees the position with trades (...Nd5) and the break ...e5.',
          'Time ...dxc4 for when White’s bishop has already moved.',
        ],
      },
      {
        id: 'qgd-exchange',
        name: 'Exchange Variation: the minority attack',
        goal: 'Play the Carlsbad structure and the minority attack, a plan you’ll meet in many openings.',
        steps: [
          { san: 'd4', note: 'Center pawn.' },
          { san: 'd5', note: 'Black meets it.' },
          { san: 'c4', note: 'The gambit.' },
          { san: 'e6', note: 'Declined.' },
          { san: 'Nc3', note: 'Pressure on d5.' },
          { san: 'Nf6', note: 'Defend.' },
          { san: 'cxd5', note: 'The Exchange Variation: White fixes the pawn structure right away.' },
          { san: 'exd5', note: 'The c8 bishop is free now, but the structure is set: the Carlsbad.' },
          { san: 'Bg5', note: 'Pin the defender of d5.' },
          { san: 'c6', note: 'Support d5 for good.' },
          { san: 'e3', note: 'Open the f1 bishop.' },
          { san: 'Be7', note: 'Break the pin.' },
          { san: 'Bd3', note: 'Develop toward h7 and e4.' },
          { san: 'Nbd7', note: 'Develop.' },
          { san: 'Nf3', note: 'Develop.' },
          { san: 'O-O', note: 'Black castles.' },
          { san: 'Qc2', note: 'Queen and bishop control e4 and aim at h7.', arrows: ['c2h7'] },
          { san: 'Re8', note: 'Rook to the half-open e-file.' },
          { san: 'O-O', note: 'White castles.' },
          { san: 'Nf8', note: 'The knight defends h7 and heads for g6 or e6.' },
          {
            san: 'Rab1',
            note: 'The rook supports b4–b5: the minority attack begins.',
            arrows: ['b2b4', 'b4b5'],
            quiz: {
              question: 'What is White’s typical plan in this structure?',
              options: [
                { text: 'The minority attack: b4–b5 to leave Black with a weak pawn', correct: true, why: 'Right. Two pawns (a and b) attack three (a, b, c). After b5xc6, Black is left with a weak c6 or d5 pawn.' },
                { text: 'Push the h-pawn to h5 for a direct mating attack', why: 'Black’s king is well defended here. The real target is Black’s queenside pawns.' },
                { text: 'Trade every piece and draw', why: 'White has a long-term, risk-free plan; there’s no reason to settle for a draw.' },
              ],
            },
          },
          { san: 'Ng6', note: 'Black looks for kingside play.' },
          { san: 'b4', note: 'The minority attack is on.' },
          { san: 'a6', note: 'Black slows down b5.' },
          { san: 'a4', note: 'Supports b5. After b5 axb5 axb5, the c6 pawn becomes a target.', arrows: ['a4b5'] },
        ],
        takeaways: [
          'cxd5 creates the Carlsbad structure.',
          'White’s plan is the minority attack: Rb1, b4, a4, b5.',
          'Black’s counterplay comes on the kingside with ...Ne4 and ...Ng6.',
        ],
      },
    ],
  },

  /* ─────────────────────────────── Scotch ─────────────────────────────── */
  {
    id: 'scotch',
    match: 'Scotch Game',
    name: 'Scotch Game',
    eco: 'C44–C45',
    side: 'w',
    level: 'Beginner',
    tagline: 'Open the center on move three.',
    overview:
      'After 1.e4 e5 2.Nf3 Nc6, the Scotch strikes with 3.d4 at once. After 3...exd4 4.Nxd4, White has a knight in the center and a pawn on e4, while Black has no center pawn at all. The position is open and easy to understand: White plays for space, quick development and often queenside castling, and Black fights back with active pieces and the ...d5 break.',
    ideas: [
      { title: 'Open the center early', text: '3.d4 forces the issue before Black is ready. The e5 pawn is attacked twice and has to take.' },
      { title: 'Pawn on e4 vs no center pawn', text: 'After Nxd4, White keeps the e4 pawn and Black has no pawn in the center. That gives White more space.' },
      { title: 'The centralized knight', text: 'The d4 knight is strong but exposed. If Black attacks it, White often trades it on c6 or retreats to b3.' },
      { title: 'The e5 push', text: 'In the Mieses line, e5 kicks the f6 knight and grabs space. Black’s pieces get pushed back.' },
      { title: 'Queenside castling', text: 'With the queen and dark bishop out fast (Qe2 or Qd2, Be3 or Bg5), White often castles long and uses the d-file.' },
      { title: 'Watch Black’s ...d5', text: 'Black’s main freeing move is ...d5. If it comes with no cost, Black’s problems are over.' },
    ],
    structure: 'Open center. White has a pawn on e4 (or e5) against Black’s d-pawn; after Nxc6 bxc6, Black has doubled c-pawns but a strong center with ...d5.',
    plans: {
      mine: ['Develop fast: Nc3, Be3 or Bg5, Qd2 or Qe2, and castle (often queenside).', 'Push e5 to gain space when the f6 knight can be kicked.', 'Against doubled c-pawns, put pressure on c6 and the c-file.'],
      theirs: ['Attack the d4 knight with ...Bc5 or ...Qf6.', 'Free the game with ...d5.', 'Use the bishop pair and open b-file after ...bxc6.'],
    },
    pitfalls: [
      { title: 'Losing the e4 pawn', text: 'After ...Nf6, e4 is attacked. Defend it with Nc3 or meet it with Nxc6 and e5; don’t leave it hanging.' },
      { title: 'Dropping the d4 knight', text: 'After ...Bc5 or ...Qf6, the d4 knight can be attacked twice. Defend it, trade it, or move it before it’s lost.' },
      { title: 'Taking on c6 too early', text: 'Nxc6 bxc6 helps Black’s center unless you follow up with e5 or quick pressure.' },
    ],
    lines: [
      {
        id: 'scotch-classical',
        name: 'Classical: 4...Bc5 5.Nb3',
        goal: 'Meet Black’s attack on the d4 knight and set up quick development with queenside castling.',
        steps: [
          { san: 'e4', note: 'Center pawn.' },
          { san: 'e5', note: 'Black meets it.' },
          { san: 'Nf3', note: 'Attack e5.', arrows: ['f3e5'] },
          { san: 'Nc6', note: 'Defend e5.' },
          {
            san: 'd4',
            note: 'The Scotch: open the center right away.',
            arrows: ['d4e5'],
            quiz: {
              question: 'What is the idea of playing d4 on move three?',
              options: [
                { text: 'Open the center before Black is fully developed', correct: true, why: 'Right. After ...exd4 Nxd4, White keeps a pawn on e4 while Black has no center pawn.' },
                { text: 'Win the e5 pawn by force', why: 'Black simply takes on d4. The point is space and an open center, not a pawn.' },
                { text: 'Prepare to castle queenside', why: 'Castling comes later. d4 is about the center.' },
              ],
            },
          },
          { san: 'exd4', note: 'Black must take, or dxe5 wins a pawn.' },
          { san: 'Nxd4', note: 'Recapture. The knight is centralized, and e4 still stands.' },
          { san: 'Bc5', note: 'Black develops with an attack on the d4 knight.', arrows: ['c5d4'] },
          {
            san: 'Nb3',
            note: 'Move the knight away and hit the bishop at the same time.',
            arrows: ['b3c5'],
            quiz: {
              question: 'Black’s bishop attacks the d4 knight. What is the cleanest answer?',
              options: [
                { text: 'Nb3, gaining time on the bishop', correct: true, why: 'Yes. The knight steps away and attacks the c5 bishop, so Black has to move it again.' },
                { text: 'c3, defending the knight with a pawn', why: 'Playable, but it takes c3 from the b1 knight. Nb3 gains a tempo instead.' },
                { text: 'Ignore it and play Bc4', why: 'Then ...Bxd4 wins a piece: nothing defends the d4 knight.' },
              ],
            },
          },
          { san: 'Bb6', note: 'The bishop keeps aiming at f2.' },
          { san: 'Nc3', note: 'Develop, and defend e4.' },
          { san: 'Nf6', note: 'Black develops with pressure on e4.' },
          { san: 'Qe2', note: 'Defends e4 and gets ready for Bg5 and queenside castling.' },
          { san: 'O-O', note: 'Black castles.' },
          { san: 'Bg5', note: 'Pin the f6 knight to the queen.', arrows: ['g5d8'] },
          { san: 'h6', note: 'Black asks the bishop.' },
          { san: 'Bh4', note: 'Keep the pin.' },
          { san: 'Re8', note: 'Black puts pressure on the e-file and e4.' },
          { san: 'O-O-O', note: 'Castle long: the king is safe and the rook lands on the d-file at once.', arrows: ['d1d7'] },
        ],
        takeaways: [
          'Answer ...Bc5 with Nb3, gaining time.',
          'Defend e4 with Nc3 and Qe2.',
          'Queenside castling puts a rook on the open d-file straight away.',
        ],
      },
      {
        id: 'scotch-mieses',
        name: 'Mieses: 4...Nf6 5.Nxc6 and e5',
        goal: 'Gain space with the e5 push and play against Black’s doubled c-pawns.',
        steps: [
          { san: 'e4', note: 'Center pawn.' },
          { san: 'e5', note: 'Black meets it.' },
          { san: 'Nf3', note: 'Attack e5.' },
          { san: 'Nc6', note: 'Defend e5.' },
          { san: 'd4', note: 'Open the center.' },
          { san: 'exd4', note: 'Black takes.' },
          { san: 'Nxd4', note: 'Recapture.' },
          { san: 'Nf6', note: 'Black attacks e4 at once.', arrows: ['f6e4'] },
          { san: 'Nxc6', note: 'Trade first, so that e5 can come with tempo.' },
          { san: 'bxc6', note: 'Black takes toward the center, opening the b-file.' },
          {
            san: 'e5',
            note: 'Kick the f6 knight and grab space.',
            arrows: ['e5f6'],
            quiz: {
              question: 'Black’s knight on f6 attacks e4. What’s White’s most active answer?',
              options: [
                { text: 'e5, kicking the knight and gaining space', correct: true, why: 'Right. The knight must move, and the e5 pawn cramps Black’s kingside.' },
                { text: 'Bd3, defending e4', why: 'Solid but passive. Black plays ...d5 and gets a fine center.' },
                { text: 'Qf3, defending e4', why: 'The queen comes out early and gets in the way. e5 is stronger.' },
              ],
            },
          },
          { san: 'Qe7', note: 'Black pins the e5 pawn to the king and attacks it.' },
          { san: 'Qe2', note: 'Break the pin and defend e5.' },
          { san: 'Nd5', note: 'The knight goes to the center.' },
          { san: 'c4', note: 'Kick the knight again. Every tempo pushes Black back.' },
          { san: 'Nb6', note: 'The knight retreats.' },
          { san: 'Nc3', note: 'Develop.' },
          { san: 'Qe6', note: 'Black attacks c4 and gets off the e-file.' },
          { san: 'Qe4', note: 'Defend c4 and centralize the queen.' },
          { san: 'Bb4', note: 'Black pins the knight.' },
          { san: 'Bd2', note: 'Unpin. White has more space and an easy plan: Bd3, O-O and f4.' },
        ],
        takeaways: [
          'After ...Nf6, Nxc6 and e5 gains space with tempo.',
          'Each move that kicks Black’s knight (e5, c4) gains time.',
          'Black’s doubled c-pawns are a long-term target.',
        ],
      },
    ],
  },

  /* ──────────────────────── Against the Scandinavian ──────────────────────── */
  {
    id: 'vs-scandinavian',
    match: 'Scandinavian Defense',
    name: 'Against the Scandinavian',
    eco: 'B01',
    side: 'w',
    level: 'Beginner',
    tagline: 'Punish the early queen with fast development.',
    overview:
      'After 1.e4 d5 2.exd5, Black usually takes back with the queen. That breaks the rule about bringing the queen out early, and White makes Black pay with moves that develop and attack it: Nc3, d4, Nf3, Bd2. White ends up with more space and faster development; Black hopes the solid c6–e6 structure holds. Against 2...Nf6, White can keep the extra center pawn and build with c4 and Nc3.',
    ideas: [
      { title: 'Nc3 with tempo', text: 'The queen on d5 is attacked at once by Nc3. Every move that hits the queen is a free developing move.' },
      { title: 'Grab the center with d4', text: 'Black traded the d-pawn for White’s e-pawn, so d4 gives White the only pawn in the center.' },
      { title: 'Develop toward the queen', text: 'Bd2 (against ...Qa5), Nb5 ideas and Nd5 tricks keep the queen under fire.' },
      { title: 'Bc4 and Bd2', text: 'Against ...Qa5, Bc4 aims at f7 and e6; Bd2 unpins the c3 knight and sets up Nd5.' },
      { title: 'Against 2...Nf6: c4', text: 'If Black delays taking on d5, c4 and Nc3 build a big center while the knight is kicked around.' },
    ],
    structure: 'White pawn on d4 against Black’s c6/e6 (or c7/e7). White has more space; Black has a solid but passive setup with no center pawn.',
    plans: {
      mine: ['Nc3, d4, Nf3 and fast development, gaining time on the queen.', 'Castle long in sharper lines and push on the kingside.', 'Use the extra space; the d5 square and e5 outpost are White’s.'],
      theirs: ['...Qa5 or ...Qd6 to keep the queen safe, then ...c6, ...Bf5 and ...e6.', 'Develop the light bishop before ...e6.', 'Trade pieces to ease the lack of space.'],
    },
    pitfalls: [
      { title: 'Chasing the queen with nothing behind it', text: 'Attack the queen with developing moves, not with pawn pushes that weaken your position.' },
      { title: 'Ignoring ...Bb4 pins', text: 'With the queen on a5 and a bishop on b4, the c3 knight is pinned twice. Bd2 is often needed.' },
      { title: 'Letting ...Qb4 or ...Qxb2 in', text: 'The queen on d6 or a5 can grab the b2 pawn if you forget about it.' },
    ],
    lines: [
      {
        id: 'scandi-qa5',
        name: 'Main line: 3...Qa5',
        goal: 'Develop with tempo against the queen and learn the Nd5 trick.',
        steps: [
          { san: 'e4', note: 'Center pawn.' },
          { san: 'd5', note: 'The Scandinavian: Black challenges e4 at once.' },
          { san: 'exd5', note: 'Take. Black must spend a move to win the pawn back.' },
          { san: 'Qxd5', note: 'Black recaptures with the queen, bringing it out early.' },
          {
            san: 'Nc3',
            note: 'Develop with an attack on the queen.',
            arrows: ['c3d5'],
            quiz: {
              question: 'Black’s queen is in the middle of the board. What’s White’s best idea?',
              options: [
                { text: 'Nc3, developing with an attack on the queen', correct: true, why: 'Right. White develops and Black has to spend another move on the queen.' },
                { text: 'c4, kicking the queen with a pawn', why: 'It kicks the queen, but leaves d4 weak and doesn’t develop a piece.' },
                { text: 'Qe2+, checking the king', why: 'An early queen move for White too, and Black blocks with ...Be6 or trades queens.' },
              ],
            },
          },
          { san: 'Qa5', note: 'The queen goes to a5, out of the way and pinning the knight later with ...Bb4.' },
          { san: 'd4', note: 'Take the center. White now has the only center pawn.' },
          { san: 'Nf6', note: 'Black develops.' },
          { san: 'Nf3', note: 'Develop.' },
          { san: 'c6', note: 'Gives the queen a retreat on c7 or d8 and stops Nb5.' },
          { san: 'Bc4', note: 'The bishop aims at f7 and at e6, where Black wants a pawn.', arrows: ['c4f7'] },
          { san: 'Bf5', note: 'Black develops the light bishop before ...e6.' },
          {
            san: 'Bd2',
            note: 'Unpins the c3 knight in advance, so Nd5 becomes a threat: the knight would hit the a5 queen.',
            arrows: ['c3d5'],
            quiz: {
              question: 'Why is Bd2 a useful move here?',
              options: [
                { text: 'It stops ...Bb4 pins and makes Nd5 a threat to the a5 queen', correct: true, why: 'Yes. With the bishop on d2, the c3 knight can jump to d5 and expose the queen to Bd2.' },
                { text: 'It prepares to trade dark bishops', why: 'Not the main idea. The point is the queen on a5.' },
                { text: 'It protects the b2 pawn', why: 'b2 is not under attack here.' },
              ],
            },
          },
          { san: 'e6', note: 'Black closes the light-square diagonal and opens the f8 bishop.' },
          { san: 'Qe2', note: 'Connects toward queenside castling and supports d5 and e5 ideas.' },
          { san: 'Bb4', note: 'Black pins the c3 knight.' },
          { san: 'O-O-O', note: 'Castle long, adding the rook to d4 and taking the king out of the center.' },
          { san: 'Nbd7', note: 'Black develops.' },
          { san: 'a3', note: 'Ask the bishop: trade on c3 or retreat. White has more space and a lead in development.' },
        ],
        takeaways: [
          'Nc3 hits the queen and develops.',
          'd4 gives White the only center pawn.',
          'Bd2 sets up Nd5 against the a5 queen and defuses ...Bb4 pins.',
        ],
      },
      {
        id: 'scandi-qd6',
        name: 'Modern: 3...Qd6',
        goal: 'Handle the flexible queen retreat with a calm fianchetto setup.',
        steps: [
          { san: 'e4', note: 'Center pawn.' },
          { san: 'd5', note: 'The Scandinavian.' },
          { san: 'exd5', note: 'Take.' },
          { san: 'Qxd5', note: 'Queen recaptures.' },
          { san: 'Nc3', note: 'Develop with tempo.' },
          { san: 'Qd6', note: 'The modern retreat: the queen eyes d4 and h2 and can’t be hit easily.' },
          { san: 'd4', note: 'Take the center.' },
          { san: 'Nf6', note: 'Develop.' },
          { san: 'Nf3', note: 'Develop.' },
          { san: 'a6', note: 'Stops Nb5 hitting the queen and c7.' },
          {
            san: 'g3',
            note: 'Prepares Bg2 and Bf4, and blocks the queen’s diagonal toward h2.',
            quiz: {
              question: 'Black’s queen is on d6. How can White keep it from being comfortable?',
              options: [
                { text: 'Plan Bf4 with tempo, prepared by g3 and Bg2', correct: true, why: 'Right. The bishop can come to f4 attacking the queen, and the fianchetto bishop hits the long diagonal.' },
                { text: 'Nb5, attacking the queen', why: '...a6 just stopped that. Plans change with the position.' },
                { text: 'Qe2, offering a queen trade', why: 'Trading queens throws away White’s lead in development.' },
              ],
            },
          },
          { san: 'Bg4', note: 'Black pins the f3 knight.' },
          { san: 'Bg2', note: 'The fianchetto bishop aims down the long diagonal at b7.', arrows: ['g2b7'] },
          { san: 'Nc6', note: 'Black adds pressure on d4.' },
          { san: 'O-O', note: 'Castle. The king is safe and the rook can go to e1.' },
          { san: 'O-O-O', note: 'Black castles long, putting a rook on the d-file against d4.' },
          { san: 'Bf4', note: 'Develop with tempo on the queen.', arrows: ['f4d6'] },
          { san: 'Qd7', note: 'The queen steps back. White is ahead in development, with ideas like d5 or Qd3 and a queenside attack.' },
        ],
        takeaways: [
          'Against ...Qd6, Bf4 can come with tempo; g3 and Bg2 prepare it.',
          'Each queen move is another tempo for White’s development.',
          'If Black castles long, attack on the queenside.',
        ],
      },
      {
        id: 'scandi-nf6',
        name: 'Against 2...Nf6: build with c4',
        goal: 'Grab the center when Black delays taking on d5.',
        steps: [
          { san: 'e4', note: 'Center pawn.' },
          { san: 'd5', note: 'The Scandinavian.' },
          { san: 'exd5', note: 'Take.' },
          { san: 'Nf6', note: 'Black wants to take back with the knight, keeping the queen at home.' },
          { san: 'd4', note: 'Take the center while Black wins back the pawn.' },
          { san: 'Nxd5', note: 'Black recaptures.' },
          {
            san: 'c4',
            note: 'Kick the knight and build a big pawn center.',
            arrows: ['c4d5'],
            quiz: {
              question: 'Black’s knight is on d5. What’s the most ambitious plan?',
              options: [
                { text: 'c4, kicking the knight and taking more center', correct: true, why: 'Right. With pawns on c4 and d4, White controls the center and the knight has to retreat.' },
                { text: 'Bc4, attacking the knight', why: 'Black can defend with ...Nb6 or ...e6. It’s fine, but c4 grabs more space.' },
                { text: 'Nc3, offering a trade', why: 'Trading knights helps Black, who has less space.' },
              ],
            },
          },
          { san: 'Nb6', note: 'The knight retreats.' },
          { san: 'Nf3', note: 'Develop.' },
          { san: 'g6', note: 'Black fianchettoes to pressure d4.' },
          { san: 'Nc3', note: 'Develop, supporting d5 and e4.' },
          { san: 'Bg7', note: 'The bishop hits d4.', arrows: ['g7d4'] },
          { san: 'h3', note: 'Stops ...Bg4 pinning the defender of d4.' },
          { san: 'O-O', note: 'Black castles.' },
          { san: 'Be3', note: 'Defend d4. White has a big center: plan Be2, O-O and d5 at the right moment.' },
        ],
        takeaways: [
          'If Black delays taking on d5, play d4 and c4 for a big center.',
          'h3 stops pins on the defender of d4.',
          'Protect d4 against the g7 bishop and c6 knight.',
        ],
      },
    ],
  },

  /* ─────────────────────────────── Sicilian ─────────────────────────────── */
  {
    id: 'sicilian',
    match: 'Sicilian Defense',
    name: 'Sicilian Defense',
    eco: 'B20–B99',
    side: 'b',
    level: 'Intermediate',
    tagline: 'Fight for the win with Black from move one.',
    overview:
      'After 1.e4 c5, Black fights for d4 from the side instead of copying White. The positions are unbalanced: Black usually gets an extra center pawn and the half-open c-file, while White gets faster development and attacking chances. This course covers the Najdorf main ideas and the two most common ways White avoids the Open Sicilian.',
    ideas: [
      { title: 'Trade a wing pawn for a center pawn', text: 'After d4 cxd4, Black has two center pawns (d and e) against White’s one. That’s a long-term trump.' },
      { title: 'The half-open c-file', text: 'Black’s rooks and queen use the c-file, often with ...Rc8 and the exchange sacrifice ...Rxc3.' },
      { title: '...a6 and ...b5', text: 'The Najdorf’s ...a6 controls b5 and prepares queenside expansion with ...b5.' },
      { title: 'The d5 square', text: 'After ...e5, d5 is a hole. Black must control it with ...Be6, ...Nf6 and ...Nbd7, or break with ...d5.' },
      { title: 'The ...d5 break', text: 'In many Sicilians, a well-timed ...d5 frees Black’s game completely.' },
    ],
    structure: 'Open Sicilian: Black’s d6 and e6/e5 against White’s e4, with the c-file half-open for Black and the d-file for White. Alapin: often an isolated d-pawn for White.',
    plans: {
      mine: ['Expand on the queenside with ...a6, ...b5 and pressure on the c-file.', 'Control d5 and look for the ...d5 break.', 'Use the exchange sacrifice ...Rxc3 to wreck White’s pawns.'],
      theirs: ['Attack on the kingside, often with f3, g4 and opposite-side castling.', 'Use the d5 outpost for a knight.', 'Avoid the main lines with 2.c3 or 3.Bb5+.'],
    },
    pitfalls: [
      { title: 'Allowing a clamp', text: 'If White gets c4 and e4 with no Black counterplay (the Maróczy Bind), Black is cramped. ...Nf6 hitting e4 keeps White from setting it up easily.' },
      { title: 'Losing control of d5', text: 'After ...e5, trading off the defenders of d5 can leave White’s knight on a monster square.' },
      { title: 'Slow play in sharp lines', text: 'When kings castle on opposite sides, every tempo counts. Pawn storms beat piece maneuvers.' },
    ],
    lines: [
      {
        id: 'najdorf',
        name: 'Najdorf: ...a6 and ...e5',
        goal: 'Learn the Najdorf’s main structure and Black’s plans around d5 and the c-file.',
        steps: [
          { san: 'e4', note: 'White takes the center.' },
          { san: 'c5', note: 'Fight for d4 from the side. The game will be unbalanced.', arrows: ['c5d4'] },
          { san: 'Nf3', note: 'White prepares d4.' },
          { san: 'd6', note: 'Controls e5 and prepares ...Nf6.' },
          { san: 'd4', note: 'White opens the center.' },
          {
            san: 'cxd4',
            note: 'Trade a wing pawn for a center pawn.',
            quiz: {
              question: 'Why is ...cxd4 good for Black in the long run?',
              options: [
                { text: 'Black gets an extra center pawn and the half-open c-file', correct: true, why: 'Right. Black will have d and e pawns against White’s lone e-pawn, plus the c-file for the rooks.' },
                { text: 'It wins a pawn', why: 'White takes back with the knight right away; material stays level.' },
                { text: 'It stops White from castling', why: 'It doesn’t affect castling at all.' },
              ],
            },
          },
          { san: 'Nxd4', note: 'White recaptures with a centralized knight.' },
          { san: 'Nf6', note: 'Hit e4, so White must defend with Nc3 and can’t set up c4.', arrows: ['f6e4'] },
          { san: 'Nc3', note: 'Defends e4.' },
          { san: 'a6', note: 'The Najdorf: control b5 and prepare ...e5 and ...b5.', arrows: ['a6b5'] },
          { san: 'Be2', note: 'A classical, calm setup.' },
          {
            san: 'e5',
            note: 'Grab space and kick the knight. d5 becomes a hole, but Black will control it with pieces.',
            arrows: ['e5d4'],
            quiz: {
              question: 'After ...e5, which square becomes Black’s main worry?',
              options: [
                { text: 'd5: no pawn can cover it, so Black must control it with pieces', correct: true, why: 'Yes. Black fights for d5 with ...Be6, ...Nf6 and ...Nbd7. If Black ever plays ...d5 safely, Black is fine.' },
                { text: 'f5', why: 'f5 is covered by the c8 bishop and isn’t a big issue here.' },
                { text: 'b5', why: '...a6 already took care of b5.' },
              ],
            },
          },
          { san: 'Nb3', note: 'The knight retreats.' },
          { san: 'Be7', note: 'Develop and prepare to castle.' },
          { san: 'O-O', note: 'White castles.' },
          { san: 'O-O', note: 'Black castles.' },
          { san: 'Be3', note: 'White develops, eyeing b6.' },
          { san: 'Be6', note: 'Fight for d5.', arrows: ['e6d5'] },
          { san: 'Qd2', note: 'White connects the rooks.' },
          { san: 'Nbd7', note: 'The knight covers c5 and f6, and can go to b6 to add control of d5.' },
          { san: 'a4', note: 'White stops ...b5.' },
          { san: 'Rc8', note: 'Rook to the half-open c-file, Black’s main highway. Watch for ...Rxc3!', arrows: ['c8c3'] },
        ],
        takeaways: [
          '...cxd4 gives Black an extra center pawn and the c-file.',
          'After ...e5, every Black piece helps control d5.',
          'Rooks go to the c-file; the ...Rxc3 exchange sacrifice is a key idea.',
        ],
      },
      {
        id: 'alapin',
        name: 'Against the Alapin (2.c3)',
        goal: 'Strike back in the center before d4 lands, and play against the isolated pawn.',
        steps: [
          { san: 'e4', note: 'Center pawn.' },
          { san: 'c5', note: 'The Sicilian.' },
          { san: 'c3', note: 'The Alapin: White wants d4 and to recapture with a pawn.' },
          {
            san: 'd5',
            note: 'Hit the center right away. With c3 played, Nc3 can’t chase the queen after ...Qxd5.',
            quiz: {
              question: 'Why does ...d5 work well against 2.c3?',
              options: [
                { text: 'White’s c-pawn blocks Nc3, so the queen is safe on d5', correct: true, why: 'Right. Normally an early queen gets hit by Nc3, but c3 took that square.' },
                { text: 'It wins the e4 pawn by force', why: 'White just takes on d5. The point is the safe queen, not material.' },
                { text: 'It prepares ...Qa5+', why: 'Not the point here.' },
              ],
            },
          },
          { san: 'exd5', note: 'White takes.' },
          { san: 'Qxd5', note: 'The queen is centralized and safe.' },
          { san: 'd4', note: 'White builds the center.' },
          { san: 'Nf6', note: 'Develop.' },
          { san: 'Nf3', note: 'Develop.' },
          { san: 'e6', note: 'Open the f8 bishop.' },
          { san: 'Be2', note: 'Develop.' },
          { san: 'Nc6', note: 'Pressure on d4.' },
          { san: 'O-O', note: 'White castles.' },
          { san: 'cxd4', note: 'Trade, leaving White with an isolated d-pawn after cxd4.' },
          { san: 'cxd4', note: 'Recapture. The d4 pawn has no neighbors on c or e.' },
          { san: 'Be7', note: 'Get ready to castle.' },
          { san: 'Nc3', note: 'Hits the queen.' },
          {
            san: 'Qd6',
            note: 'The queen steps back but keeps an eye on d4 and the blockade square d5.',
            arrows: ['d6d4'],
            quiz: {
              question: 'Why is White’s d4 pawn a long-term target?',
              options: [
                { text: 'It’s isolated: no pawn can defend it', correct: true, why: 'Yes. Black will pile up with ...O-O, ...Rd8, ...Nb4–d5 and trade pieces, because the weakness grows in an endgame.' },
                { text: 'It’s doubled', why: 'There is only one White d-pawn.' },
                { text: 'It’s on a light square', why: 'The square color isn’t what makes it weak.' },
              ],
            },
          },
        ],
        takeaways: [
          'Against 2.c3, ...d5 and ...Qxd5 is safe because Nc3 isn’t possible yet.',
          'Black aims for an IQP position and blockades d5.',
          'Trade pieces: the isolated pawn gets weaker as the board empties.',
        ],
      },
      {
        id: 'moscow',
        name: 'Against 3.Bb5+ (the Moscow)',
        goal: 'Neutralize White’s quiet sideline by trading light bishops and striking with ...d5.',
        steps: [
          { san: 'e4', note: 'Center pawn.' },
          { san: 'c5', note: 'The Sicilian.' },
          { san: 'Nf3', note: 'Develop.' },
          { san: 'd6', note: 'Prepare ...Nf6.' },
          { san: 'Bb5+', note: 'White avoids the Open Sicilian with a check.' },
          { san: 'Bd7', note: 'Block with the bishop and offer a trade of light bishops.' },
          { san: 'Bxd7+', note: 'White trades.' },
          { san: 'Qxd7', note: 'Recapture with the queen, keeping b8 free for the knight.' },
          { san: 'O-O', note: 'White castles.' },
          { san: 'Nc6', note: 'Develop.' },
          { san: 'c3', note: 'White prepares d4.' },
          { san: 'Nf6', note: 'Develop and hit e4.' },
          { san: 'Re1', note: 'Defend e4.' },
          { san: 'e6', note: 'Prepare ...d5 and open the f8 bishop.' },
          { san: 'd4', note: 'White takes the center.' },
          { san: 'cxd4', note: 'Trade.' },
          { san: 'cxd4', note: 'Recapture.' },
          {
            san: 'd5',
            note: 'Strike at e4 now that White has committed. Black’s pieces are ready for an open center.',
            quiz: {
              question: 'Light-squared bishops are traded. Where do Black’s central pawns belong?',
              options: [
                { text: 'On light squares, with ...e6 and ...d5', correct: true, why: 'Right. Without the light bishop, putting pawns on light squares covers the squares it used to guard.' },
                { text: 'On dark squares, with ...e5', why: 'That leaves the light squares (d5, f5) weak with no bishop to cover them.' },
                { text: 'It doesn’t matter', why: 'With one bishop gone, pawn placement matters a lot.' },
              ],
            },
          },
          { san: 'e5', note: 'White closes the center.' },
          { san: 'Ne4', note: 'The knight lands on a fine outpost, and Black has easy play with ...Be7, ...O-O and ...Rc8.' },
        ],
        takeaways: [
          'Block 3.Bb5+ with ...Bd7 and trade light bishops.',
          'With the light bishop gone, put pawns on light squares: ...e6 and ...d5.',
          'Black gets a comfortable, solid game.',
        ],
      },
    ],
  },

  /* ─────────────────────────────── French ─────────────────────────────── */
  {
    id: 'french',
    match: 'French Defense',
    name: 'French Defense',
    eco: 'C00–C19',
    side: 'b',
    level: 'Intermediate',
    tagline: 'Solid, then counterpunch at the pawn chain.',
    overview:
      'After 1.e4 e6 2.d4 d5, Black challenges e4 with a pawn supported by e6. White often closes the center with e5, building a pawn chain that points at Black’s kingside. Black answers by hitting that chain at its base with ...c5 and later at its head with ...f6. The French teaches pawn-chain strategy better than any other opening.',
    ideas: [
      { title: 'Attack the base of the chain', text: 'Against d4–e5, ...c5 hits d4, the base. Remove the base and the head (e5) becomes weak.' },
      { title: 'Pile up on d4', text: '...Nc6, ...Qb6 and ...Nf5 (from e7 or h6) all add pressure on d4.' },
      { title: 'The ...f6 break', text: 'Once d4 is under control, ...f6 attacks the head of the chain and opens the f-file for Black’s rook.' },
      { title: 'The problem bishop', text: 'The c8 bishop is blocked by e6. Black frees it with ...b6 and ...Ba6, or ...Bd7–b5, or trades it.' },
      { title: 'Space vs counterplay', text: 'White has more space on the kingside; Black has play on the queenside and in the center. Know which side you’re playing on.' },
    ],
    structure: 'Advance and Steinitz: White chain d4–e5 against Black’s e6–d5. Tarrasch with ...exd5 or ...Qxd5: open lines, sometimes an isolated pawn.',
    plans: {
      mine: ['Hit d4 with ...c5, ...Nc6, ...Qb6 and ...Nf5.', 'Break with ...f6 to open the f-file.', 'Activate or trade the c8 bishop.'],
      theirs: ['Hold d4 and keep the e5 wedge.', 'Attack on the kingside with f4–f5 or Qg4.', 'Use the space advantage to cramp Black.'],
    },
    pitfalls: [
      { title: 'Taking d4 too early in the Advance', text: 'In the Milner-Barry Gambit (6.Bd3 cxd4 7.cxd4 Bd7 8.O-O), grabbing d4 with ...Nxd4 and ...Qxd4 lets White open lines fast.' },
      { title: 'Forgetting the bishop', text: 'Leaving the c8 bishop locked in for the whole game means playing a piece down.' },
      { title: 'Kingside castling into an attack', text: 'With White’s pawns on e5 and f4, castling short can walk into Qg4, f5 and h-pawn storms. Sometimes the king belongs on the queenside or in the center.' },
    ],
    lines: [
      {
        id: 'french-advance',
        name: 'Advance Variation: hitting d4',
        goal: 'Attack White’s pawn chain at its base, piece by piece.',
        steps: [
          { san: 'e4', note: 'Center pawn.' },
          { san: 'e6', note: 'Prepare ...d5 with a pawn behind it.' },
          { san: 'd4', note: 'White builds the center.' },
          { san: 'd5', note: 'Challenge e4 at once.', arrows: ['d5e4'] },
          { san: 'e5', note: 'The Advance: White grabs space. The d4–e5 chain points at Black’s kingside.' },
          {
            san: 'c5',
            note: 'Hit the base of the chain.',
            arrows: ['c5d4'],
            quiz: {
              question: 'White’s chain is d4–e5. Where should Black attack it first?',
              options: [
                { text: 'At its base, d4, with ...c5', correct: true, why: 'Right. Undermine the base first; without d4, the e5 pawn loses its support.' },
                { text: 'At its head, e5, with ...f6 right away', why: '...f6 is a good break later, but first Black needs pressure on d4. Early ...f6 also weakens e6 and the king.' },
                { text: 'On the kingside with ...g5', why: 'That weakens Black’s own king and does nothing to the chain.' },
              ],
            },
          },
          { san: 'c3', note: 'White supports d4.' },
          { san: 'Nc6', note: 'Second attacker on d4.', arrows: ['c6d4'] },
          { san: 'Nf3', note: 'White defends d4 again.' },
          { san: 'Qb6', note: 'Third attacker on d4, and it eyes b2 too.', arrows: ['b6b2'] },
          { san: 'Be2', note: 'White develops calmly.' },
          { san: 'cxd4', note: 'Release the tension so the d4 pawn can only be defended by pieces.' },
          { san: 'cxd4', note: 'White recaptures.' },
          {
            san: 'Nh6',
            note: 'The knight heads to f5, hitting d4 a fourth time. From h6 it doesn’t block the f-pawn.',
            arrows: ['h6f5', 'f5d4'],
            quiz: {
              question: 'Where is the g8 knight headed?',
              options: [
                { text: 'To f5, to attack d4 again', correct: true, why: 'Yes. From f5 the knight pressures d4, and on f6 it would just be kicked by the e5 pawn.' },
                { text: 'To g4, to attack f2', why: 'Not the plan. The target is d4.' },
                { text: 'Nowhere: it guards h7', why: 'h7 isn’t under attack. The knight has a clear job on f5.' },
              ],
            },
          },
          { san: 'b3', note: 'White prepares Bb2 to defend d4.' },
          { san: 'Nf5', note: 'The knight arrives on f5.' },
          { san: 'Bb2', note: 'White defends d4 again.' },
          { san: 'Bb4+', note: 'Check. Blocking would loosen White’s grip on d4, so White steps the king aside instead.' },
          { san: 'Kf1', note: 'White loses the right to castle.' },
          { san: 'h5', note: 'Stops g4 from kicking the f5 knight. Black has a solid, active position.', arrows: ['h5g4'] },
        ],
        takeaways: [
          'Attack d4 with ...c5, ...Nc6, ...Qb6 and ...Nf5.',
          'Knights that can be kicked by e5 belong on e7 or h6, not f6.',
          '...h5 is fine to secure f5 when the king isn’t castled yet.',
        ],
      },
      {
        id: 'french-steinitz',
        name: 'Classical Steinitz: race on opposite wings',
        goal: 'Learn the sharp structure where kings castle on opposite sides.',
        steps: [
          { san: 'e4', note: 'Center pawn.' },
          { san: 'e6', note: 'The French.' },
          { san: 'd4', note: 'Center.' },
          { san: 'd5', note: 'Challenge e4.' },
          { san: 'Nc3', note: 'White defends e4 with a piece.' },
          { san: 'Nf6', note: 'Attack e4 again.' },
          { san: 'e5', note: 'The Steinitz: the knight must move.' },
          { san: 'Nfd7', note: 'Back to d7, where it supports ...c5 and can hit e5 later.' },
          { san: 'f4', note: 'White supports e5 with a second pawn.' },
          { san: 'c5', note: 'Hit the base.' },
          { san: 'Nf3', note: 'White develops.' },
          { san: 'Nc6', note: 'More pressure on d4.' },
          { san: 'Be3', note: 'White defends d4.' },
          { san: 'cxd4', note: 'Release the tension.' },
          { san: 'Nxd4', note: 'White recaptures with the knight.' },
          {
            san: 'Bc5',
            note: 'Pin the knight to e3 and challenge White’s best piece.',
            quiz: {
              question: 'What does ...Bc5 aim for?',
              options: [
                { text: 'To trade off White’s strong d4 knight and use the dark squares', correct: true, why: 'Right. White’s pawns on f4 and e5 are on dark squares, so trading dark-squared pieces helps Black.' },
                { text: 'To attack f2 and mate', why: 'There’s no mate. The point is the d4 knight.' },
                { text: 'To get ready for ...Bxe3 and ...Qh4+', why: 'Not the main idea here.' },
              ],
            },
          },
          { san: 'Qd2', note: 'White prepares queenside castling.' },
          { san: 'O-O', note: 'Black castles short; the attack will come on the queenside.' },
          { san: 'O-O-O', note: 'White castles long. Opposite-side castling: a race begins.' },
          { san: 'a6', note: 'Prepares ...b5–b4 to open lines toward White’s king.', arrows: ['b7b5', 'b5b4'] },
        ],
        takeaways: [
          'In the Steinitz, the f6 knight goes to d7 and supports ...c5.',
          'Trade dark-squared pieces: White’s pawns are on dark squares.',
          'With opposite-side castling, push pawns at the opponent’s king fast.',
        ],
      },
      {
        id: 'french-tarrasch',
        name: 'Tarrasch: open lines with ...Qxd5',
        goal: 'Get free piece play in an open position.',
        steps: [
          { san: 'e4', note: 'Center pawn.' },
          { san: 'e6', note: 'The French.' },
          { san: 'd4', note: 'Center.' },
          { san: 'd5', note: 'Challenge e4.' },
          { san: 'Nd2', note: 'The Tarrasch: the knight defends e4 without being pinned by ...Bb4.' },
          { san: 'c5', note: 'Strike at once, before White builds up.' },
          { san: 'exd5', note: 'White opens the position.' },
          { san: 'Qxd5', note: 'Recapture with the queen. White’s knight is on d2, not c3, so it can’t chase her.' },
          { san: 'Ngf3', note: 'Develop.' },
          { san: 'cxd4', note: 'Trade, opening lines.' },
          { san: 'Bc4', note: 'Tempo on the queen.' },
          { san: 'Qd6', note: 'The queen steps back but keeps watching d4.' },
          { san: 'O-O', note: 'White castles.' },
          { san: 'Nf6', note: 'Develop.' },
          { san: 'Nb3', note: 'White heads to win back d4.' },
          { san: 'Nc6', note: 'Defend d4 for now.' },
          { san: 'Nbxd4', note: 'White takes the pawn back.' },
          { san: 'Nxd4', note: 'Trade knights.' },
          { san: 'Nxd4', note: 'White recaptures.' },
          {
            san: 'a6',
            note: 'Prepares ...Qc7, ...Bd6 and ...b5 with ...Bb7. The c8 bishop gets a great diagonal.',
            arrows: ['b7b5'],
            quiz: {
              question: 'How does Black solve the French bishop problem in this open line?',
              options: [
                { text: 'With ...b5 and ...Bb7, using the open long diagonal', correct: true, why: 'Right. With the center open, the bishop finds a great diagonal on b7.' },
                { text: 'With ...f6 and ...e5', why: 'That weakens Black’s king and isn’t needed in an open position.' },
                { text: 'It stays on c8 forever', why: 'Never leave a piece out of play.' },
              ],
            },
          },
        ],
        takeaways: [
          'Against 3.Nd2, ...c5 opens the game before White develops fully.',
          '...Qxd5 is safe because White’s knight is on d2, not c3.',
          'The c8 bishop goes to b7 via ...a6 and ...b5.',
        ],
      },
    ],
  },

  /* ─────────────────────────────── Caro-Kann ─────────────────────────────── */
  {
    id: 'caro-kann',
    match: 'Caro-Kann Defense',
    name: 'Caro-Kann Defense',
    eco: 'B10–B19',
    side: 'b',
    level: 'Beginner',
    tagline: 'A French where the bishop gets out first.',
    overview:
      'After 1.e4 c6 2.d4 d5, Black challenges e4 just like in the French, but with the c-pawn instead. That leaves the e6 square free, so Black develops the light-squared bishop to f5 or g4 before playing ...e6. The result is a rock-solid position with no bad bishop. White usually tries to gain space or attack the bishop with h4–h5.',
    ideas: [
      { title: 'Bishop before ...e6', text: 'Black develops the c8 bishop to f5 or g4 first, then closes the door with ...e6.' },
      { title: 'Solid pawn structure', text: 'With pawns on c6 and e6 (or d5 and e6), Black has no weaknesses and a safe king.' },
      { title: 'The ...c5 break', text: 'In the Advance Variation, ...c5 hits d4, like in the French.' },
      { title: 'Watch out for h4–h5', text: 'White often chases the f5 bishop with g4 or h4–h5. Keep a retreat on h7.' },
      { title: 'Minority attack in reverse', text: 'In the Exchange Variation, Black can push ...b5–b4 against White’s c3 pawn.' },
    ],
    structure: 'Classical: Black’s c6 and e6 against White’s d4, with no other center pawns. Advance: White chain d4–e5 against Black’s c6/c5 and d5. Exchange: Carlsbad structure, colors reversed.',
    plans: {
      mine: ['Develop the light bishop, then ...e6, ...Nd7, ...Ngf6, ...Be7 and castle.', 'Break with ...c5 in the Advance Variation.', 'Minority attack with ...b5–b4 in the Exchange Variation.'],
      theirs: ['Gain space and attack the bishop with h4–h5 or g4.', 'Castle long and attack the kingside.', 'Use the e5 outpost for a knight.'],
    },
    pitfalls: [
      { title: 'The ...Ngf6 blunder', text: 'In the Classical, 4...Nd7 5.Bc4 Ngf6?? 6.Ng5 e6 7.Qe2 threatens Nxf7 or Nxe6. Learn the move order.' },
      { title: 'Trapped bishop', text: 'In the Advance, a careless ...Bf5 can be chased by g4 and h4. Keep a retreat square.' },
      { title: 'Too passive', text: 'Solid isn’t the same as passive. Black needs a break, usually ...c5 or ...e5.' },
    ],
    lines: [
      {
        id: 'caro-classical',
        name: 'Classical: ...Bf5',
        goal: 'Develop the light bishop before ...e6, and handle White’s h4–h5 push.',
        steps: [
          { san: 'e4', note: 'Center pawn.' },
          {
            san: 'c6',
            note: 'Prepares ...d5 with the c-pawn, keeping e6 free.',
            quiz: {
              question: 'Compared with the French (1...e6), what is the main benefit of 1...c6?',
              options: [
                { text: 'The c8 bishop can come out before ...e6', correct: true, why: 'Right. In the French, ...e6 locks the bishop in. Here it develops to f5 or g4 first.' },
                { text: 'Black gets a faster kingside attack', why: 'The Caro-Kann is about solidity, not attack.' },
                { text: 'It prepares ...Qa5+', why: 'Not the main idea.' },
              ],
            },
          },
          { san: 'd4', note: 'White builds the center.' },
          { san: 'd5', note: 'Challenge e4.' },
          { san: 'Nc3', note: 'White defends e4.' },
          { san: 'dxe4', note: 'Trade the center pawn.' },
          { san: 'Nxe4', note: 'White recaptures.' },
          { san: 'Bf5', note: 'The bishop comes out before ...e6, with a tempo on the knight.', arrows: ['f5e4'] },
          { san: 'Ng3', note: 'The knight hits the bishop.' },
          { san: 'Bg6', note: 'Retreat, keeping the diagonal.' },
          { san: 'h4', note: 'White threatens h5 to trap or chase the bishop.', arrows: ['h4h5'] },
          { san: 'h6', note: 'Makes h7 available: after h5 the bishop retreats to h7.' },
          { san: 'Nf3', note: 'White develops.' },
          { san: 'Nd7', note: 'Covers e5 so a White knight can’t land there and hit g6.', arrows: ['d7e5'] },
          { san: 'h5', note: 'White chases the bishop.' },
          { san: 'Bh7', note: 'The bishop is safe on h7.' },
          { san: 'Bd3', note: 'White offers a trade.' },
          { san: 'Bxd3', note: 'Trade bishops.' },
          { san: 'Qxd3', note: 'White recaptures.' },
          { san: 'e6', note: 'Now ...e6: the bishop is already outside, so nothing is locked in.' },
          { san: 'Bd2', note: 'White prepares queenside castling.' },
          { san: 'Ngf6', note: 'Develop.' },
          { san: 'O-O-O', note: 'White castles long.' },
          { san: 'Be7', note: 'Black gets ready to castle. Plans: ...c5 or ...Qc7 and ...O-O-O.' },
        ],
        takeaways: [
          'Bishop out (f5) before ...e6.',
          '...h6 gives the bishop h7 against h4–h5.',
          '...Nd7 stops a knight landing on e5.',
        ],
      },
      {
        id: 'caro-advance',
        name: 'Advance: ...Bf5 and ...c5',
        goal: 'Meet White’s space grab with the bishop outside the chain and the ...c5 break.',
        steps: [
          { san: 'e4', note: 'Center pawn.' },
          { san: 'c6', note: 'The Caro-Kann.' },
          { san: 'd4', note: 'Center.' },
          { san: 'd5', note: 'Challenge e4.' },
          { san: 'e5', note: 'The Advance: White grabs space.' },
          { san: 'Bf5', note: 'Bishop out before ...e6.' },
          { san: 'Nf3', note: 'White develops.' },
          { san: 'e6', note: 'Now the door closes, with the bishop outside.' },
          { san: 'Be2', note: 'A quiet, popular setup.' },
          {
            san: 'c5',
            note: 'Black spends a second tempo on the c-pawn, but it hits d4, the base of the chain.',
            arrows: ['c5d4'],
            quiz: {
              question: 'Black has already played ...c6. Why push ...c5 now?',
              options: [
                { text: 'It hits d4, the base of White’s chain', correct: true, why: 'Right. Just like in the French, the base of the chain is the target, and the tempo is worth it.' },
                { text: 'To open the c-file for the queen', why: 'That is a bonus, not the main reason.' },
                { text: 'To give the b8 knight the c6 square', why: 'c6 is a bonus, but the knight could also use d7. The real point is d4.' },
              ],
            },
          },
          { san: 'O-O', note: 'White castles.' },
          { san: 'Nc6', note: 'More pressure on d4.' },
          { san: 'c3', note: 'White supports d4.' },
          { san: 'cxd4', note: 'Release the tension.' },
          { san: 'cxd4', note: 'White recaptures.' },
          { san: 'Nge7', note: 'Not ...Nf6 (kicked by e5). From e7 the knight can go to c8–b6 or g6.' },
          { san: 'Nc3', note: 'White develops.' },
          { san: 'Nc8', note: 'Heading for b6, where it controls c4 and d5.', arrows: ['c8b6'] },
          { san: 'Be3', note: 'White defends d4.' },
          { san: 'Nb6', note: 'The knight eyes c4 and supports d5. Next: ...Be7 and castle.', arrows: ['b6c4'] },
        ],
        takeaways: [
          'Bishop to f5 before ...e6.',
          'Hit the base of the chain with ...c5, even at the cost of a tempo.',
          'Knights go to e7, not f6, when e5 can kick them.',
        ],
      },
      {
        id: 'caro-exchange',
        name: 'Exchange: the reversed minority attack',
        goal: 'Learn the Carlsbad structure from Black’s side, with ...b5–b4.',
        steps: [
          { san: 'e4', note: 'Center pawn.' },
          { san: 'c6', note: 'The Caro-Kann.' },
          { san: 'd4', note: 'Center.' },
          { san: 'd5', note: 'Challenge e4.' },
          { san: 'exd5', note: 'The Exchange Variation.' },
          { san: 'cxd5', note: 'Recapture, opening the c-file for Black.' },
          { san: 'Bd3', note: 'White develops, eyeing h7.' },
          { san: 'Nc6', note: 'Develop with pressure on d4.' },
          { san: 'c3', note: 'White supports d4.' },
          { san: 'Nf6', note: 'Develop.' },
          { san: 'Bf4', note: 'White develops outside the chain.' },
          { san: 'Bg4', note: 'The bishop comes out actively before ...e6, eyeing White’s queen on d1.' },
          { san: 'Qb3', note: 'White hits b7.', arrows: ['b3b7'] },
          { san: 'Qd7', note: 'Defends b7 calmly.' },
          { san: 'Nd2', note: 'White develops.' },
          { san: 'e6', note: 'Now ...e6: the bishop is already outside.' },
          { san: 'Ngf3', note: 'White develops.' },
          { san: 'Bd6', note: 'Offer a trade of dark-squared bishops.' },
          { san: 'Bxd6', note: 'White trades.' },
          { san: 'Qxd6', note: 'Recapture.' },
          { san: 'O-O', note: 'White castles.' },
          { san: 'O-O', note: 'Black castles.' },
          { san: 'Rae1', note: 'White prepares Ne5.' },
          {
            san: 'Rab8',
            note: 'The rook supports ...b5–b4: Black’s minority attack.',
            arrows: ['b7b5', 'b5b4'],
            quiz: {
              question: 'What is Black’s plan in this structure?',
              options: [
                { text: 'Minority attack: ...b5–b4 against White’s c3 pawn', correct: true, why: 'Right. It’s the Queen’s Gambit Exchange plan with colors reversed: create a weak pawn on c3 or d4.' },
                { text: 'Push ...e5 at once', why: 'With d5 and e5 both gone, Black’s center would be weak. The queenside plan is more reliable.' },
                { text: 'Attack the king with ...h5–h4', why: 'White’s king is safe; the target is the queenside.' },
              ],
            },
          },
        ],
        takeaways: [
          'Develop the light bishop actively before ...e6.',
          'Calmly defend b7 against Qb3.',
          'Black’s plan is the minority attack ...b5–b4.',
        ],
      },
    ],
  },

  /* ────────────────────────── King's Indian ────────────────────────── */
  {
    id: 'kings-indian',
    match: "King's Indian Defense",
    name: 'King’s Indian Defense',
    eco: 'E60–E99',
    side: 'b',
    level: 'Intermediate',
    tagline: 'Let White take the center, then attack it.',
    overview:
      'After 1.d4 Nf6 2.c4 g6, Black lets White build a big pawn center, then strikes at it with ...e5 (or ...c5). When the center locks, both sides attack where their pawns point: White on the queenside with c5, Black on the kingside with ...f5, ...f4 and ...g5. It’s one of the most dynamic answers to 1.d4.',
    ideas: [
      { title: 'Hypermodern center', text: 'Black controls the center from a distance with Nf6 and Bg7, then challenges it with pawns.' },
      { title: 'Strike with ...e5', text: '...e5 is Black’s main break; it fights for d4 and opens the g7 bishop if the center opens.' },
      { title: 'Pawns point the way', text: 'When White plays d5 and the center locks, attack on the side your pawns point: Black on the kingside, White on the queenside.' },
      { title: 'The ...f5 break', text: 'With the knight off f6 (to d7 or e8), ...f5 hits e4 and starts the kingside attack.' },
      { title: 'The g7 bishop', text: 'The fianchetto bishop protects Black’s king and comes to life when the center opens.' },
    ],
    structure: 'Mar del Plata: White’s c4, d5, e4 against Black’s d6, e5, f5. Exchange lines: an open d-file and symmetrical pawns, with the d4 square important for Black.',
    plans: {
      mine: ['Develop with ...Nf6, ...g6, ...Bg7, ...d6 and castle.', 'Strike with ...e5; if White plays d5, go ...f5, ...f4, ...g5.', 'In the Exchange line, use the d4 square and play ...c6 and ...Nd7–c5.'],
      theirs: ['Grab space with c4, d4, e4.', 'Play d5 and attack the queenside with c5 and b4.', 'Trade queens with dxe5 for a calm endgame.'],
    },
    pitfalls: [
      { title: 'Opening the center too early', text: 'If Black plays ...e5 before castling, dxe5 dxe5 Qxd8 can leave the king stuck in the center.' },
      { title: 'Slow kingside play', text: 'In the Mar del Plata, White’s c5 break comes fast. Black’s attack must not stop.' },
      { title: 'Forgetting the bishop', text: 'Don’t trade the g7 bishop lightly: it guards your king.' },
    ],
    lines: [
      {
        id: 'kid-mar-del-plata',
        name: 'Mar del Plata: kingside pawn storm',
        goal: 'Learn the most famous King’s Indian structure and its race on opposite wings.',
        steps: [
          { san: 'd4', note: 'Center pawn.' },
          { san: 'Nf6', note: 'Control e4 and keep options open.' },
          { san: 'c4', note: 'White grabs space.' },
          { san: 'g6', note: 'Prepare the fianchetto.' },
          { san: 'Nc3', note: 'White develops.' },
          { san: 'Bg7', note: 'The bishop aims at the center from a distance.', arrows: ['g7d4'] },
          { san: 'e4', note: 'White builds a big center.' },
          { san: 'd6', note: 'Prepare ...e5.' },
          { san: 'Nf3', note: 'White develops.' },
          { san: 'O-O', note: 'Castle first, so the king isn’t in the center when lines open.' },
          { san: 'Be2', note: 'The Classical setup.' },
          { san: 'e5', note: 'The main strike at the center.', arrows: ['e5d4'] },
          { san: 'O-O', note: 'White castles.' },
          { san: 'Nc6', note: 'More pressure on d4.' },
          { san: 'd5', note: 'White locks the center and kicks the knight.' },
          {
            san: 'Ne7',
            note: 'The knight heads for the kingside, where Black’s attack will be.',
            quiz: {
              question: 'The center is locked. Where should Black attack?',
              options: [
                { text: 'On the kingside with ...f5, the side the pawns point to', correct: true, why: 'Right. Black’s pawn chain d6–e5 points at the kingside, so that’s where Black has space.' },
                { text: 'On the queenside with ...b5', why: 'That’s where White is stronger. Attack where your pawns point.' },
                { text: 'Nowhere: wait for White', why: 'Waiting lets White break with c5 at leisure. Black needs counterplay now.' },
              ],
            },
          },
          { san: 'Ne1', note: 'White frees the f-pawn and heads to d3, supporting c5.' },
          { san: 'Nd7', note: 'Clears the way for ...f5.', arrows: ['f7f5'] },
          { san: 'Be3', note: 'White develops.' },
          { san: 'f5', note: 'The key break, hitting e4.', arrows: ['f5e4'] },
          { san: 'f3', note: 'White supports e4.' },
          { san: 'f4', note: 'Gains space and kicks the bishop. Now the pawn storm continues.' },
          { san: 'Bf2', note: 'The bishop retreats.' },
          { san: 'g5', note: 'Next come ...Ng6, ...Rf6–h6 and ...g4. A race: White’s c5 vs Black’s kingside attack.', arrows: ['g5g4'] },
        ],
        takeaways: [
          'Castle, then strike with ...e5.',
          'When White plays d5, attack where your pawns point: ...f5, ...f4, ...g5.',
          'Move the f6 knight (to d7) to free the f-pawn.',
        ],
      },
      {
        id: 'kid-exchange',
        name: 'Exchange line: the queenless middlegame',
        goal: 'Stay comfortable when White trades queens to avoid the sharp lines.',
        steps: [
          { san: 'd4', note: 'Center pawn.' },
          { san: 'Nf6', note: 'Develop.' },
          { san: 'c4', note: 'Space.' },
          { san: 'g6', note: 'Fianchetto.' },
          { san: 'Nc3', note: 'Develop.' },
          { san: 'Bg7', note: 'Bishop on the long diagonal.' },
          { san: 'e4', note: 'Big center.' },
          { san: 'd6', note: 'Prepare ...e5.' },
          { san: 'Nf3', note: 'Develop.' },
          { san: 'O-O', note: 'Castle.' },
          { san: 'Be2', note: 'Classical.' },
          { san: 'e5', note: 'Strike.' },
          { san: 'dxe5', note: 'White trades to simplify.' },
          { san: 'dxe5', note: 'Recapture.' },
          { san: 'Qxd8', note: 'Queens come off.' },
          { san: 'Rxd8', note: 'Recapture. Black’s king is already safe, which is why castling first mattered.' },
          { san: 'Bg5', note: 'Pins the f6 knight to the d8 rook.' },
          { san: 'Re8', note: 'The rook steps off d8, out of any pin, and protects e5.' },
          { san: 'Nd5', note: 'White’s knight jumps to the d5 hole.' },
          { san: 'Nxd5', note: 'Trade it off.' },
          { san: 'cxd5', note: 'White recaptures.' },
          {
            san: 'c6',
            note: 'Challenge the d5 pawn at once.',
            quiz: {
              question: 'White has a pawn on d5. How does Black deal with it?',
              options: [
                { text: 'Undermine it with ...c6', correct: true, why: 'Right. ...c6 removes the cramping pawn and opens the c-file for Black.' },
                { text: 'Leave it and play ...f5', why: 'The d5 pawn would cramp Black and support a knight or bishop on c7 or e6.' },
                { text: 'Attack it with ...Nd7–f6', why: 'One piece can’t win it, and the knight is better on c5.' },
              ],
            },
          },
          { san: 'Bc4', note: 'White supports d5.' },
          { san: 'cxd5', note: 'Trade.' },
          { san: 'Bxd5', note: 'White recaptures.' },
          { san: 'Nd7', note: 'The knight heads to c5 or f6. Black is fully equal.', arrows: ['d7c5'] },
        ],
        takeaways: [
          'Castle before ...e5 so the queen trade doesn’t catch the king in the center.',
          'Undermine a pawn on d5 with ...c6.',
          'The c5 square is a great home for Black’s knight.',
        ],
      },
    ],
  },
];

export const courseById = (id: string) => COURSES.find(c => c.id === id);

/** The course that teaches an opening from the explorer, by its name. */
export const courseForOpening = (name: string) => COURSES.find(c => c.match && name.startsWith(c.match));
