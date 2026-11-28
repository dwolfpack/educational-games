/* Orbit Command — pure game logic (no DOM). Shared by the UI and the Node tests.
 * Content follows the 8th-grade geography unit "אסטרונומיה – מסע בחלל ובזמן":
 * chapter A (the universe and its parts) and chapter B (the solar system), textbook pp. 11–31.
 */
(function (root) {
  "use strict";

  // ---------- Missions and questions ----------
  // Question types:
  //   mcq   {q, options:[correct, ...wrong], why}
  //   tf    {q, answer:true|false, why}
  //   order {q, items:[in correct order], why}
  //   sort  {q, bins:[a,b], items:[[text, binIndex], ...], why}
  //   match {q, pairs:[[left,right], ...], why}
  var MISSIONS = [
    {
      id: "bigbang", icon: "💥", name: "המפץ הגדול", sub: "איך נוצר היקום",
      color: "#FF8A3D",
      brief: "לפני כ־13.8 מיליארד שנה כל החומר והאנרגיה היו דחוסים בנקודה אחת קטנה. משם הכול התחיל.",
      questions: [
        { type: "order", q: "סדרו את שלבי היווצרות היקום לפי תאוריית המפץ הגדול:",
          items: ["נקודה קטנה ודחוסה שמכילה את כל החומר והאנרגיה", "התפשטות פתאומית – המפץ הגדול", "היקום מתקרר", "נוצרות גלקסיות וגרמי שמיים", "היקום ממשיך להתפשט, והגלקסיות מתרחקות זו מזו"],
          why: "קודם נקודה דחוסה, אחר כך המפץ וההתפשטות, ובזמן ההתקררות נוצרו הגלקסיות. ההתפשטות נמשכת גם היום." },
        { type: "mcq", q: "לפני כמה זמן התרחש המפץ הגדול?",
          options: ["לפני כ־13.8 מיליארד שנים", "לפני כ־4.6 מיליארד שנים", "לפני כ־138 מיליון שנים", "לפני כ־1.38 מיליארד שנים"],
          why: "המפץ הגדול התרחש לפני כ־13.8 מיליארד שנים. (4.6 מיליארד שנים זה בערך גיל השמש.)" },
        { type: "mcq", q: "מה היקום מכיל?",
          options: ["את כל סוגי החומר, את כל סוגי הקרינה, וגם אזורים ריקים לחלוטין", "רק כוכבים וכוכבי לכת", "רק חומר מוצק וגז", "רק את הגלקסיה שלנו"],
          why: "היקום הוא מרחב אינסופי שמכיל את כל סוגי החומר (מוצק, נוזל, גז) ואת כל סוגי הקרינה (אור, חום ועוד), וגם אזורים עצומים ריקים." },
        { type: "tf", q: "עם הזמן גרמי השמיים ביקום מתקרבים זה לזה.", answer: false,
          why: "לא נכון. היקום ממשיך להתפשט, ולכן גרמי השמיים מתרחקים זה מזה." },
        { type: "mcq", q: "מתי נוצרו הגלקסיות לפי תאוריית המפץ הגדול?",
          options: ["במהלך התקררות היקום, אחרי המפץ", "לפני המפץ הגדול", "רק לפני מיליון שנה", "הן לא נוצרו – הן היו תמיד"],
          why: "במהלך התקררותו של היקום נוצרו בו הגלקסיות וכל גרמי השמיים." }
      ]
    },
    {
      id: "structure", icon: "🌌", name: "מבנה היקום", sub: "צבירים, גלקסיות ושביל החלב",
      color: "#9C7BFF",
      brief: "הגופים ביקום מסודרים במדרג קבוע: צבירי גלקסיות ← גלקסיות ← ערפיליות, כוכבים וחורים שחורים.",
      questions: [
        { type: "order", q: "סדרו מהגדול לקטן:",
          items: ["היקום", "צביר גלקסיות", "גלקסיה", "כוכב"],
          why: "היקום מכיל צבירי גלקסיות, בכל צביר עשרות עד אלפי גלקסיות, ובכל גלקסיה כוכבים, ערפיליות וחור שחור." },
        { type: "mcq", q: "לאיזה צביר גלקסיות שייכת גלקסיית שביל החלב?",
          options: ["הקבוצה המקומית", "צביר אנדרומדה", "חגורת האסטרואידים", "העגלה הגדולה"],
          why: "שביל החלב שייכת לצביר הגלקסיות שנקרא \"הקבוצה המקומית\"." },
        { type: "mcq", q: "מה צורתה של גלקסיית שביל החלב?",
          options: ["ספירלה שטוחה, כמו שבשבת עם זרועות", "כדור מושלם", "טבעת ריקה", "קו ישר"],
          why: "שביל החלב היא ספירלה שטוחה – כמו שבשבת בעלת זרועות." },
        { type: "mcq", q: "כמה כוכבים יש בשביל החלב?",
          options: ["בין 200 ל־400 מיליארד", "כ־8", "כ־88", "כמיליון"],
          why: "בשביל החלב יש בין 200 ל־400 מיליארד כוכבים. (88 זה מספר קבוצות הכוכבים הרשמיות.)" },
        { type: "mcq", q: "מה הקוטר של שביל החלב, מקצה לקצה?",
          options: ["כ־100,000 שנות אור", "כ־150 מיליון ק\"מ", "כ־8 דקות אור", "כ־4.37 שנות אור"],
          why: "המרחק מקצה לקצה של שביל החלב הוא כ־100,000 שנות אור." },
        { type: "mcq", q: "איזה כוח גורם למרכיבי היקום להתקבץ לגלקסיות?",
          options: ["כוח הכבידה", "כוח החיכוך", "הרוח הסולארית", "כוח המגנט של כדור הארץ"],
          why: "מרכיבי היקום מתקבצים לגלקסיות בהשפעת כוח הכבידה." },
        { type: "mcq", q: "מה נמצא במרכזה של כל גלקסיה, לפי המדענים?",
          options: ["חור שחור עצום", "השמש שלנו", "ערפילית ריקה", "כוכב לכת ענק"],
          why: "המדענים סבורים שבלב כל גלקסיה נמצא חור שחור עצום בעל מסה כבירה." },
        { type: "mcq", q: "למה אי אפשר לראות חור שחור?",
          options: ["הכבידה שלו חזקה כל כך שאפילו אור לא יכול להימלט ממנו", "הוא קטן מדי", "הוא תמיד מוסתר מאחורי השמש", "הוא קיים רק ביום"],
          why: "בחור שחור הכבידה חזקה כל כך שהכול נמשך פנימה – גם חומר וגם קרינה, כולל אור. לכן אין מה לראות." },
        { type: "tf", q: "יש ביקום מאות מיליארדי גלקסיות.", answer: true,
          why: "נכון. ביקום קיימות מאות מיליארדי גלקסיות במגוון צורות וגדלים." },
        { type: "mcq", q: "מהי העדות לקיומו של חור שחור?",
          options: ["קרינה מיוחדת שנפלטת כשחומר מכוכב קרוב \"נקרע\" ונופל לתוכו", "אור לבן חזק שיוצא ממנו", "צל שחור על הירח", "רעש שאפשר לשמוע מכדור הארץ"],
          why: "כשכוכב קרוב לחור שחור, חומר נקרע ממנו ונופל פנימה, ומשתחררת אנרגיה אדירה בקרינה ייחודית." }
      ]
    },
    {
      id: "stars", icon: "⭐", name: "חיי כוכב", sub: "ערפיליות, היתוך וסוף הדרך",
      color: "#FFD447",
      brief: "כוכבים נולדים בערפיליות, בוערים מהיתוך מימן להליום, ובסוף חייהם מחזירים חומר לחלל. זה תהליך מחזורי.",
      questions: [
        { type: "order", q: "סדרו את מהלך החיים של כוכב:",
          items: ["ערפילית של גז ואבק", "הגז והאבק נדחסים בגלל כוח הכבידה", "מימן מתמזג להליום – היתוך תרמו־גרעיני", "הכוכב פולט קרינה לחלל", "המימן בגרעין נגמר", "החומר מתפזר כאבק כוכבים ומעשיר ערפיליות"],
          why: "כוכב נוצר בערפילית, נדחס, מתחיל היתוך מימן להליום ופולט קרינה. כשהמימן נגמר הוא מסיים את חייו והחומר חוזר לערפיליות." },
        { type: "match", q: "התאימו את מסת הכוכב לסוף חייו:",
          pairs: [["מסה גדולה מאוד", "סופרנובה – התפוצצות עזה"], ["מסה בינונית, כמו השמש", "ענק אדום"], ["מסה קטנה", "כוכב ננסי"]],
          why: "סוף חייו של כוכב תלוי במסה: ענקיים מתפוצצים בסופרנובה, בינוניים כמו השמש הופכים לענק אדום, וקטנים לכוכבים ננסיים." },
        { type: "mcq", q: "מה ההגדרה של כוכב?",
          options: ["גוף שמימי שמפיק קרינה בעצמו ופולט אותה לחלל", "גוף שמחזיר את אור השמש", "גוש קרח שמקיף את השמש", "כל נקודה מאירה בשמיים"],
          why: "כוכב מפיק קרינה בעצמו, כמו השמש. כוכבי לכת רק מחזירים אור." },
        { type: "mcq", q: "ממה מורכב בעיקר הגז בערפיליות?",
          options: ["מימן – היסוד הנפוץ ביותר ביקום", "חמצן", "פחמן דו־חמצני", "מים"],
          why: "הגזים בערפיליות הם בעיקר מימן, היסוד הנפוץ ביותר ביקום." },
        { type: "mcq", q: "ממה מורכב האבק הבין־כוכבי בערפיליות?",
          options: ["גרגרים קטנטנים של יסודות כמו ברזל וצורן", "קרח בלבד", "חול מכדור הארץ", "מימן נוזלי"],
          why: "האבק בערפיליות הוא גרגרים זעירים של יסודות כמו ברזל וצורן." },
        { type: "mcq", q: "איך נקרא התהליך שבו אטומי מימן מתמזגים לאטומי הליום בתוך כוכב?",
          options: ["היתוך תרמו־גרעיני", "בעירה", "אידוי", "התפשטות"],
          why: "בטמפרטורה של מיליוני מעלות אטומי מימן מתמזגים להליום – היתוך תרמו־גרעיני – ומשתחררת אנרגיה עצומה." },
        { type: "tf", q: "מהלך הקיום של כוכבים הוא תהליך מחזורי.", answer: true,
          why: "נכון. חומר מכוכבים שמתו חוזר לערפיליות, ומשם נולדים כוכבים חדשים." },
        { type: "mcq", q: "איפה נוצרים כוכבים חדשים?",
          options: ["בערפיליות הגדולות", "בתוך חורים שחורים", "בחגורת האסטרואידים", "על פני כוכבי לכת"],
          why: "בגדולות שבערפיליות נוצרים כוכבים חדשים בעקבות כוח הכבידה." }
      ]
    },
    {
      id: "distance", icon: "📏", name: "מרחקים בחלל", sub: "יחידה אסטרונומית ושנת אור",
      color: "#3DD6C4",
      brief: "בתוך מערכת השמש מודדים ביחידות אסטרונומיות. מחוץ לה – בשנות אור. שנת אור היא מרחק, לא זמן!",
      questions: [
        { type: "match", q: "התאימו כל יחידה לערך שלה:",
          pairs: [["יחידה אסטרונומית", "כ־150 מיליון ק\"מ"], ["שנת אור", "כ־9.5 טריליון ק\"מ"], ["מהירות האור", "כ־300,000 ק\"מ בשנייה"], ["שניית אור", "7.5 הקפות של כדור הארץ"]],
          why: "יחידה אסטרונומית = המרחק מכדור הארץ לשמש. שנת אור = המרחק שהאור עובר בשנה, בערך 9.46 טריליון ק\"מ." },
        { type: "order", q: "סדרו מהקרוב לרחוק מכדור הארץ:",
          items: ["הירח – כשניית אור ורבע", "השמש – כ־8 דקות אור ושליש", "אלפא קנטאורי – 4.37 שנות אור", "גלקסיית אנדרומדה – 2.4 מיליון שנות אור"],
          why: "הירח הכי קרוב, אחריו השמש. אלפא קנטאורי הוא הכוכב הקרוב ביותר אחרי השמש, ואנדרומדה היא הגלקסיה הקרובה." },
        { type: "mcq", q: "שנת אור היא יחידה של...",
          options: ["מרחק", "זמן", "מהירות", "בהירות"],
          why: "מלכודת קלאסית! שנת אור היא המרחק שקרן אור עוברת במשך שנה." },
        { type: "mcq", q: "באיזו יחידה נוח למדוד את המרחק מכדור הארץ למאדים?",
          options: ["יחידות אסטרונומיות", "שנות אור", "סנטימטרים", "מיליוני שנות אור"],
          why: "בתחומי מערכת השמש מודדים ביחידות אסטרונומיות. שנות אור משמשות מחוץ למערכת השמש." },
        { type: "mcq", q: "מהי יחידה אסטרונומית?",
          options: ["המרחק מכדור הארץ לשמש", "המרחק מכדור הארץ לירח", "המרחק שהאור עובר בשנה", "קוטר כדור הארץ"],
          why: "יחידה אסטרונומית היא המרחק של כדור הארץ מהשמש, כ־150,000,000 ק\"מ." },
        { type: "mcq", q: "כמה זמן לוקח לאור השמש להגיע אלינו?",
          options: ["כ־8 דקות ושליש", "כשנייה ורבע", "כ־4 שנים", "כשעה"],
          why: "השמש נמצאת במרחק של כ־8 דקות אור ושליש. שנייה ורבע זה המרחק לירח." },
        { type: "mcq", q: "איך מחשבים את אורכה של שנת אור?",
          options: ["מהירות האור × מספר השניות בשנה", "מהירות האור ÷ 365", "המרחק לשמש × 365", "מהירות הקול × מספר השניות בשנה"],
          why: "שנת אור = מהירות האור (כ־300,000 ק\"מ בשנייה) × מספר השניות בשנה ≈ 9.5 טריליון ק\"מ." },
        { type: "tf", q: "הכוכב הקרוב ביותר אלינו אחרי השמש הוא אלפא קנטאורי.", answer: true,
          why: "נכון. אלפא קנטאורי נמצא במרחק של 4.37 שנות אור." }
      ]
    },
    {
      id: "planets", icon: "🪐", name: "כוכבי הלכת", sub: "סלעיים, גזיים וננסיים",
      color: "#4DA3FF",
      brief: "8 כוכבי לכת מקיפים את השמש. ארבעה סלעיים קרובים, ארבעה גזיים ענקיים רחוקים, ויש גם כוכבי לכת ננסיים.",
      questions: [
        { type: "order", q: "סדרו את כוכבי הלכת מהקרוב לשמש אל הרחוק:",
          items: ["חמה", "נגה", "ארץ", "מאדים", "צדק", "שבתאי", "אוראנוס", "נפטון"],
          why: "חמה, נגה, ארץ, מאדים (סלעיים) – ואז צדק, שבתאי, אוראנוס, נפטון (גזיים)." },
        { type: "sort", q: "מיינו: סלעי או גזי?", bins: ["סלעי (ארצי)", "גזי (ענק)"],
          items: [["חמה", 0], ["נגה", 0], ["ארץ", 0], ["מאדים", 0], ["צדק", 1], ["שבתאי", 1], ["אוראנוס", 1], ["נפטון", 1]],
          why: "הסלעיים: חמה, נגה, ארץ, מאדים. הגזיים: צדק, שבתאי, אוראנוס, נפטון." },
        { type: "sort", q: "לאיזו קבוצה מתאימה כל תכונה?", bins: ["כוכבי לכת סלעיים", "כוכבי לכת גזיים"],
          items: [["מסלולם קרוב יותר לשמש", 0], ["גדולים", 1], ["בעיקר גז, ללא קרקע מוצקה", 1], ["מסה קטנה יחסית", 0], ["ירחים רבים וטבעות", 1], ["כבידה חלשה יותר", 0], ["מעט ירחים, ללא טבעות", 0], ["כבידה חזקה ביותר", 1]],
          why: "הסלעיים קרובים, קטנים, בעלי מסה וכבידה קטנות ומעט ירחים. הגזיים רחוקים, גדולים, מסיביים, עם ירחים רבים וטבעות." },
        { type: "match", q: "התאימו כל תנועה לשמה:",
          pairs: [["סיבוב אחד של כוכב לכת סביב צירו", "יממה"], ["הקפה אחת של כוכב לכת סביב השמש", "שנה"]],
          why: "סיבוב סביב הציר = יממה. הקפה סביב השמש = שנה. שתי התנועות קורות בו־זמנית, בלי הפסקה." },
        { type: "mcq", q: "מה שומר על כוכבי הלכת במסלול קבוע סביב השמש?",
          options: ["שיווי משקל בין כוח הכבידה של השמש (פנימה) לתנופת הסיבוב (החוצה)", "רק הכבידה של השמש", "רוח השמש שדוחפת אותם", "הירחים שמושכים אותם"],
          why: "כבידת השמש מושכת פנימה ותנופת הסיבוב מושכת החוצה. האיזון ביניהן שומר על המסלול." },
        { type: "mcq", q: "למה כוכבי לכת נראים מאירים?",
          options: ["הם מחזירים את האור שמגיע מהשמש", "הם מפיקים אור בעצמם", "יש בהם היתוך גרעיני", "הם עשויים מקרח"],
          why: "כוכבי לכת לא מפיקים אנרגיה בעצמם – הם מחזירים את אור השמש." },
        { type: "mcq", q: "איזה מאלה הוא כוכב לכת ננסי?",
          options: ["פלוטו", "מאדים", "נפטון", "הירח"],
          why: "כוכבי לכת ננסיים: פלוטו, קרס, אריס, מאקה־מאקה." },
        { type: "mcq", q: "מה מאפיין כוכב לכת ננסי?",
          options: ["צורתו לא לגמרי כדורית, מסתו קטנה וסביבתו לא נקייה מגרמי שמיים אחרים", "הוא הכי גדול במערכת השמש", "הוא מפיק אור בעצמו", "אין לו מסלול סביב השמש"],
          why: "כוכב לכת ננסי: צורה לא לגמרי כדורית, מסה קטנה יחסית, וסביבתו לא נקייה מגרמים אחרים." },
        { type: "mcq", q: "איפה נמצא כוכב הלכת הננסי קרס?",
          options: ["בין מאדים לצדק", "בין ארץ למאדים", "מעבר לנפטון", "בין חמה לנגה"],
          why: "קרס נמצא בין מאדים לצדק, בחגורת האסטרואידים." },
        { type: "mcq", q: "מה הטמפרטורה על פני השמש?",
          options: ["כ־6,000 מעלות צלזיוס", "כ־15 מיליון מעלות צלזיוס", "כ־100 מעלות צלזיוס", "כמיליארד מעלות צלזיוס"],
          why: "על פני השמש כ־6,000 מעלות, ובמרכזה כ־15 מיליון מעלות." },
        { type: "tf", q: "השמש היא כוכב ענק, מהגדולים ביקום.", answer: false,
          why: "לא נכון. השמש היא כוכב בינוני בגודלו." },
        { type: "mcq", q: "ממה נוצרו כוכבי הלכת?",
          options: ["משאריות הגז והאבק שלא נדחסו לתוך השמש", "מחלקים שהתנתקו מהשמש בפיצוץ", "משביטים שהתנגשו", "מחורים שחורים"],
          why: "כוכבי הלכת הם שאריות הגז והאבק שנותרו כשהשמש נוצרה בערפילית." }
      ]
    },
    {
      id: "small", icon: "☄️", name: "ירחים, אסטרואידים ושביטים", short: "שביטים וירחים", sub: "וגם כוכבים נופלים וקבוצות כוכבים",
      color: "#FF6FA8", arcade: true,
      brief: "שלב טיסה! היגו את החללית לשער עם התשובה הנכונה. במחשב: חיצים. בטלפון: הקישו על הנתיב.",
      questions: [
        { type: "match", q: "התאימו כל גרם שמיים לתיאור שלו:",
          pairs: [["ירח", "לוויין של כוכב לכת"], ["אסטרואיד", "גוש סלע או מתכת"], ["שביט", "קרח, אבק וגזים קפואים"], ["מטאור", "נשרף באטמוספרה"], ["מטאוריט", "מגיע עד פני הקרקע"]],
          why: "ירח מקיף כוכב לכת; אסטרואיד הוא סלע או מתכת; שביט עשוי קרח, אבק וגזים קפואים; מטאור נשרף באוויר; מטאוריט מגיע לקרקע." },
        { type: "mcq", q: "איפה נמצאת חגורת האסטרואידים?",
          options: ["בין מאדים לצדק", "בין ארץ לירח", "מעבר לנפטון"],
          why: "רוב האסטרואידים נמצאים בין מסלול מאדים (סלעי) למסלול צדק (גזי)." },
        { type: "mcq", q: "הכבידה על הירח היא בערך...",
          options: ["שישית מזו של כדור הארץ", "כפולה מזו של כדור הארץ", "שווה לזו של כדור הארץ"],
          why: "הכבידה על הירח היא כשישית מזו של כדור הארץ. קוטרו 3,476 ק\"מ והרכבו סלעי." },
        { type: "mcq", q: "עד איזה מרחק מהשמש מגיעים השביטים?",
          options: ["עד כשנת אור", "עד מאדים בלבד", "עד הירח"],
          why: "השביטים מקיפים את השמש עד למרחק של כשנת אור – המעגל החיצוני של מערכת השמש." },
        { type: "tf", q: "\"כוכב נופל\" הוא בעצם כוכב שנופל מהשמיים.", answer: false,
          why: "לא נכון. כוכב נופל הוא מטאור – חלקיק של אסטרואיד או שביט שנשרף באטמוספרה." },
        { type: "mcq", q: "כמה קבוצות כוכבים רשמיות יש?",
          options: ["88", "12", "8"],
          why: "יש 88 קבוצות כוכבים רשמיות. 12 מהן הן המזלות." },
        { type: "tf", q: "הכוכבים בקבוצת כוכבים קרובים זה לזה וקשורים זה לזה.", answer: false,
          why: "לא נכון! הכוכבים בקבוצה רחוקים מאוד זה מזה ואינם קשורים. הם רק נראים קרובים מכדור הארץ." },
        { type: "mcq", q: "למה בני האדם השתמשו בקבוצות כוכבים מאז ימי קדם?",
          options: ["לניווט בלילה", "לחיזוי רעידות אדמה", "למדידת טמפרטורה"],
          why: "מהלך הכוכבים בשמיים קבוע, ולכן הם עזרו לנווט בלילה." },
        { type: "mcq", q: "מה גודלם של אסטרואידים?",
          options: ["ממטרים בודדים ועד עשרות ק\"מ", "תמיד גדולים מהירח", "כגרגר חול בלבד"],
          why: "אסטרואידים נעים בגודלם ממטרים בודדים ועד עשרות קילומטרים." },
        { type: "mcq", q: "הירח של כדור הארץ הוא...",
          options: ["אחד הירחים הגדולים במערכת השמש", "הירח הקטן ביותר במערכת השמש", "כוכב לכת ננסי"],
          why: "הירח שלנו הוא אחד הירחים הגדולים ביותר במערכת השמש." }
      ]
    }
  ];

  var RANKS = [
    { xp: 0, name: "צוער/ת", icon: "🎖️" },
    { xp: 300, name: "טייס/ת", icon: "🛩️" },
    { xp: 700, name: "נווט/ת", icon: "🧭" },
    { xp: 1200, name: "קפטן/ית", icon: "🚀" },
    { xp: 2000, name: "מפקד/ת המשימה", icon: "🌟" }
  ];

  var ACHIEVEMENTS = [
    { id: "first", icon: "🛰️", name: "שיגור ראשון", desc: "סיימת משימה ראשונה" },
    { id: "streak8", icon: "⚡", name: "מהירות האור", desc: "8 תשובות נכונות ברצף" },
    { id: "flawless", icon: "💎", name: "בלי טעויות", desc: "משימה שלמה בלי אף טעות" },
    { id: "allmissions", icon: "🌌", name: "חוקר/ת היקום", desc: "סיימת את כל 6 המשימות" },
    { id: "allgold", icon: "🏆", name: "כל הזהב", desc: "תג זהב בכל המשימות" },
    { id: "ready", icon: "🎓", name: "מוכן/ה למבחן", desc: "90% ומעלה במבחן מרכז הבקרה" },
    { id: "pilot", icon: "🕹️", name: "טייס/ת אסטרואידים", desc: "שלב הטיסה בלי התנגשות" },
    { id: "review", icon: "🔁", name: "לומד/ת מטעויות", desc: "תיקנת 5 טעויות בחזרה" },
    { id: "days3", icon: "📅", name: "שלושה ימי אימון", desc: "התאמנת ב־3 ימים שונים" }
  ];

  // ---------- helpers ----------
  function shuffle(arr, rnd) {
    rnd = rnd || Math.random;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function qid(missionId, index) { return missionId + ":" + index; }
  function mission(id) { for (var i = 0; i < MISSIONS.length; i++) if (MISSIONS[i].id === id) return MISSIONS[i]; return null; }
  function questionById(id) {
    var p = String(id).split(":"); var m = mission(p[0]); if (!m) return null;
    var q = m.questions[Number(p[1])]; return q ? { mission: m, index: Number(p[1]), q: q } : null;
  }

  // Grading. Returns {correct: bool, score: 0..1}.
  function grade(q, answer) {
    if (q.type === "mcq") { var ok = answer === q.options[0]; return { correct: ok, score: ok ? 1 : 0 }; }
    if (q.type === "tf") { var ok2 = answer === q.answer; return { correct: ok2, score: ok2 ? 1 : 0 }; }
    if (q.type === "order") {
      var right = 0; for (var i = 0; i < q.items.length; i++) if (answer[i] === q.items[i]) right++;
      return { correct: right === q.items.length, score: right / q.items.length, wrongAt: q.items.map(function (it, i) { return answer[i] !== it; }) };
    }
    // sort and match are graded item by item in the UI; answer = number of first-try mistakes
    if (q.type === "sort" || q.type === "match") {
      var n = q.type === "sort" ? q.items.length : q.pairs.length;
      var mistakes = Math.max(0, Number(answer) || 0);
      return { correct: mistakes === 0, score: Math.max(0, (n - mistakes) / n) };
    }
    return { correct: false, score: 0 };
  }

  // XP for one question: base 50 × score, +25 if fully right first time, streak bonus.
  function xpFor(score, firstTryCorrect, streak) {
    var xp = Math.round(50 * score);
    if (firstTryCorrect) xp += 25;
    if (streak >= 3) xp += Math.min(50, (streak - 2) * 10);
    return xp;
  }

  function rankFor(xp) {
    var r = RANKS[0];
    for (var i = 0; i < RANKS.length; i++) if (xp >= RANKS[i].xp) r = RANKS[i];
    var next = RANKS[RANKS.indexOf(r) + 1] || null;
    return { rank: r, next: next, progress: next ? (xp - r.xp) / (next.xp - r.xp) : 1 };
  }

  // Patch for a mission from its accuracy (mean score across its questions on the latest run).
  function patchFor(accuracy) {
    if (accuracy >= 0.999) return "gold";
    if (accuracy >= 0.8) return "silver";
    return "bronze";
  }

  // ---------- Progress state ----------
  function newState() {
    return { v: 1, xp: 0, best: {}, mastery: {}, wrong: {}, achievements: {}, days: [], fixed: 0, bestStreak: 0, exam: null };
  }
  // mastery[qid] = {seen, right} ; wrong[qid] = true while it needs review
  function recordAnswer(state, id, result) {
    var m = state.mastery[id] || { seen: 0, right: 0 };
    m.seen++; if (result.correct) m.right++;
    state.mastery[id] = m;
    if (result.correct) { if (state.wrong[id]) { delete state.wrong[id]; state.fixed++; } }
    else state.wrong[id] = true;
  }
  function finishMission(state, missionId, scores) {
    var acc = scores.length ? scores.reduce(function (a, b) { return a + b; }, 0) / scores.length : 0;
    var patch = patchFor(acc);
    var order = { bronze: 1, silver: 2, gold: 3 };
    var prev = state.best[missionId];
    if (!prev || order[patch] > order[prev.patch] || (order[patch] === order[prev.patch] && acc > prev.acc)) state.best[missionId] = { patch: patch, acc: acc };
    return { accuracy: acc, patch: patch };
  }
  function topicMastery(state) {
    return MISSIONS.map(function (m) {
      var seen = 0, right = 0;
      m.questions.forEach(function (q, i) { var x = state.mastery[qid(m.id, i)]; if (x) { seen += x.seen; right += x.right; } });
      return { id: m.id, name: m.name, icon: m.icon, seen: seen, pct: seen ? right / seen : null };
    });
  }
  // Which achievements are newly earned. ctx: {streak, flawlessMission, arcadeNoHit, examPct}
  function checkAchievements(state, ctx) {
    ctx = ctx || {};
    var earned = [];
    function give(id) { if (!state.achievements[id]) { state.achievements[id] = Date.now(); earned.push(id); } }
    var done = Object.keys(state.best);
    if (done.length >= 1) give("first");
    if ((ctx.streak || 0) >= 8 || state.bestStreak >= 8) give("streak8");
    if (ctx.flawlessMission) give("flawless");
    if (MISSIONS.every(function (m) { return state.best[m.id]; })) give("allmissions");
    if (MISSIONS.every(function (m) { return state.best[m.id] && state.best[m.id].patch === "gold"; })) give("allgold");
    if (ctx.examPct != null && ctx.examPct >= 0.9) give("ready");
    if (ctx.arcadeNoHit) give("pilot");
    if (state.fixed >= 5) give("review");
    if (state.days.length >= 3) give("days3");
    return earned;
  }
  function markDay(state, date) {
    var d = (date || new Date()).toISOString().slice(0, 10);
    if (state.days.indexOf(d) === -1) state.days.push(d);
    if (state.days.length > 60) state.days = state.days.slice(-60);
  }

  // Mission Control exam: N single-answer questions (mcq/tf) spread across all missions.
  function buildExam(n, rnd) {
    var pool = [];
    MISSIONS.forEach(function (m) { m.questions.forEach(function (q, i) { if (q.type === "mcq" || q.type === "tf") pool.push(qid(m.id, i)); }); });
    // take round-robin across missions so every topic is covered
    var byM = MISSIONS.map(function (m) { return shuffle(pool.filter(function (id) { return id.indexOf(m.id + ":") === 0; }), rnd); });
    var out = [];
    for (var k = 0; out.length < n && k < 50; k++) byM.forEach(function (list) { if (out.length < n && list[k]) out.push(list[k]); });
    return shuffle(out, rnd);
  }
  function reviewList(state) { return Object.keys(state.wrong).filter(function (id) { return questionById(id); }); }

  function daysUntil(dateStr, now) {
    var t = new Date(dateStr + "T00:00:00"); var n = now || new Date();
    var a = new Date(n.getFullYear(), n.getMonth(), n.getDate());
    return Math.round((t - a) / 86400000);
  }

  var api = {
    MISSIONS: MISSIONS, RANKS: RANKS, ACHIEVEMENTS: ACHIEVEMENTS, TEST_DATE: "2026-12-02",
    shuffle: shuffle, qid: qid, mission: mission, questionById: questionById, grade: grade, xpFor: xpFor,
    rankFor: rankFor, patchFor: patchFor, newState: newState, recordAnswer: recordAnswer, finishMission: finishMission,
    topicMastery: topicMastery, checkAchievements: checkAchievements, markDay: markDay, buildExam: buildExam,
    reviewList: reviewList, daysUntil: daysUntil
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.OC = api;
})(this);
