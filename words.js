// 依「英文單字卡1」至「英文單字卡4」排列。每列為單字、詞性、解釋、英文例句、中文翻譯。
const decks = [
`progress|n.|進步、進展，指逐漸向目標靠近。|Keeping a diary helps me see my progress in English.|寫日記讓我看得出自己的英文進步了多少。
preservation|n.|保存、維護，使事物免於受損或消失。|The museum works on the preservation of old maps.|這間博物館致力於保存古地圖。
glimpse|n.|一瞥，指短暫看到的景象。|I caught a glimpse of a deer through the trees.|我從樹縫間瞥見一隻鹿。
identity|n.|身分，也指一個人對自己是誰的認同。|The songs we sing are part of our cultural identity.|我們唱的歌是文化認同的一部分。
development|n.|發展，指逐步成長或改變的過程。|The new railway helped the development of the town.|新鐵路帶動了這座小鎮的發展。
treasure|v.|珍愛、珍惜，重視某人或某物。|I treasure the letters my grandfather wrote to me.|我很珍惜祖父寫給我的信。
replace|v.|更換、取代，用另一個事物代替原來的。|Can you replace the broken handle with a new one?|你能把壞掉的把手換成新的嗎？
endanger|v.|危及，使人或事物陷入危險。|Plastic bags in the ocean endanger sea turtles.|海裡的塑膠袋會危及海龜。
abundance|n.|大量、充裕，指數量非常多。|There is an abundance of fresh fruit at the market.|市場裡有非常多新鮮水果。
campaign|n.|為了達成特定目標而舉辦的一連串活動。|Our class started a campaign to reduce food waste.|我們班發起了減少廚餘的行動。
conclude|v.|下結論，根據資料或觀察做出判斷。|What can we conclude from these survey results?|從這些調查結果可以得出什麼結論？
transport|v.|運送，把人或物品從一地送到另一地。|Farmers use small trucks to transport vegetables.|農民用小貨車運送蔬菜。
situated|adj.|位於某處，常用於描述位置。|The library is situated between two parks.|圖書館位於兩座公園之間。
drown|v.|淹死、溺斃，也可指聲音蓋過另一種聲音。|The drums were loud enough to drown out my voice.|鼓聲大到蓋過了我的說話聲。
spare|adj.|多餘的、備用的，指暫時用不到的。|I keep a spare key in my backpack.|我在背包裡放了一把備用鑰匙。
priceless|adj.|無價的，珍貴到無法用金錢衡量。|This old family photo is priceless to me.|這張老全家福對我而言是無價之寶。
relieve|v.|減輕、緩解疼痛或壓力等不適。|Drawing helps me relieve stress after exams.|畫畫能幫我紓解考後的壓力。
urban|adj.|都市的，與城市生活或環境有關。|Rooftop gardens bring nature into urban areas.|屋頂花園把大自然帶進都市。
resident|n.|居民，長期住在某個地方的人。|A local resident showed us the way to the station.|一位當地居民指引我們去車站的路。
crucial|adj.|至關重要的，足以影響結果的。|Timing is crucial when you take a sports photo.|拍攝運動照片時，時機非常重要。
urgent|adj.|緊急的，需要立即處理的。|I left an urgent message for the coach.|我留了一則緊急訊息給教練。
enormous|adj.|極大的，形容尺寸、數量或程度。|An enormous tree shades the school gate.|一棵大樹在校門口遮出一片樹蔭。
mission|n.|任務、使命，指肩負的重要工作。|Our mission is to find homes for stray cats.|我們的任務是幫流浪貓找家。
fond|adj.|喜愛的，常用 be fond of 表示喜歡。|My little brother is fond of making paper planes.|我弟弟很喜歡摺紙飛機。`,
`gender|n.|性別，常用來討論身分認同及社會角色。|Anyone can join the team regardless of gender.|不分性別，任何人都可以加入這支隊伍。
gap|n.|差距、間隔，指兩者之間的不同或空隙。|The gap between the two teams was just one point.|兩隊的差距只有一分。
population|n.|人口，指某一地區的居民總數。|The population of our town has doubled in ten years.|我們鎮的人口在十年間增加了一倍。
protest|v.|抗議，公開表達反對的意見。|Students gathered to protest against the new rule.|學生聚集起來抗議新規定。
injustice|n.|不公正、不公平的待遇。|The novel tells the story of a girl who fights injustice.|小說描寫一位女孩對抗不公的故事。
domestic|adj.|家庭的、家務的，也可指國內的。|Everyone in our family shares the domestic work.|我們家每個人都分擔家務。
chore|n.|例行的家務或瑣事。|My least favorite chore is washing dishes.|我最不喜歡的家事就是洗碗。
majority|n.|多數，通常指超過一半的人或事物。|The majority of students voted for a longer lunch break.|過半數的學生投票贊成延長午休。
chaos|n.|混亂，指失去秩序的狀態。|A power failure caused chaos at the station.|停電造成車站一片混亂。
additionally|adv.|此外，用來補充另一項資訊。|The tour is free. Additionally, lunch is provided.|導覽免費，此外還提供午餐。
nursery|n.|托兒所、育嬰室，也可指培育植物的苗圃。|My aunt works at a nursery for young children.|我阿姨在托兒所工作。
paralyze|v.|使癱瘓，使身體或系統無法正常運作。|A single accident can paralyze traffic on this bridge.|一起事故就可能讓這座橋的交通癱瘓。
council|n.|議會、委員會，負責討論並決定事務的團體。|The student council proposed a new lunch menu.|學生會提出了一份新的午餐菜單。
ban|v.|明令禁止某項行為或物品。|The school will ban single-use cups at the fair.|學校將禁止在園遊會使用一次性杯子。
discrimination|n.|歧視，因身分或特徵而給予不公平待遇。|The club has a clear rule against discrimination.|社團明文規定禁止歧視。
democratic|adj.|民主的，讓成員有權參與決策的。|We chose our class leader through a democratic vote.|我們以民主投票的方式選出班長。
anniversary|n.|週年紀念日，每年紀念某件事的日子。|The bookstore celebrated its tenth anniversary in May.|這家書店在五月慶祝十週年。
salary|n.|薪資，通常指按月或按年計算的固定報酬。|She saves part of her salary every month.|她每個月會把一部分薪水存起來。
tough|adj.|艱難的，也可形容人很堅強。|Choosing between these two schools was a tough decision.|在這兩所學校之間做選擇很困難。
revolutionary|adj.|革命性的，帶來重大改變的。|The printing press was a revolutionary invention.|印刷機是一項革命性的發明。
certificate|n.|證書、證明文件，用來證明資格或經歷。|Each volunteer received a certificate of appreciation.|每位志工都獲頒一張感謝狀。
strict|adj.|嚴格的，要求確實遵守規定的。|Our coach is strict about being on time.|我們教練對準時的要求很嚴格。
bold|adj.|大膽的，敢於嘗試或表達的。|The team made a bold choice and changed its design.|團隊大膽決定更改設計。
eliminate|v.|消除、排除，也可指淘汰。|We can eliminate two wrong answers right away.|我們可以立刻排除兩個錯誤答案。
marvelous|adj.|極好的、令人讚嘆的。|We had a marvelous view of the bay from the hill.|我們從山丘上看到絕美的海灣景色。`,
`overflow|v.|溢出，因裝得太滿而流到外面。|The river may overflow after days of heavy rain.|連日豪雨後，河水可能會溢出河岸。
narrow|adj.|狹窄的，兩側之間距離很小的。|We walked down a narrow street lined with shops.|我們走過一條兩旁都是商店的窄街。
extent|n.|程度、範圍，指事物所達到的限度。|We still do not know the extent of the damage.|我們還不知道損害的程度。
decline|v.|下降、減少，也可指婉拒。|Ticket sales usually decline in winter.|冬天的票券銷量通常會下降。
dramatically|adv.|大幅地、顯著地，形容變化幅度很大。|The price of strawberries dropped dramatically in March.|草莓價格在三月大幅下跌。
flock|n.|一群，通常指聚在一起的鳥或羊。|A flock of birds flew over the playground.|一群鳥飛過操場上空。
expansion|n.|擴建、擴張，指規模或範圍變大。|The expansion of the library created space for group work.|圖書館擴建後，多了小組討論的空間。
invasion|n.|入侵、侵犯，指未經允許闖入或干涉。|Reading my diary without asking is an invasion of privacy.|沒問過我就看我的日記，是侵犯隱私的行為。
complaint|n.|抱怨、申訴，指對問題或不滿的表達。|A neighbor made a complaint about the noise.|有位鄰居針對噪音提出申訴。
thoughtless|adj.|欠缺考慮的，沒有顧及他人感受的。|It was thoughtless of me to leave you waiting outside.|讓你在外面等，是我考慮不周。
tenant|n.|房客、承租人，付租金使用房屋或土地的人。|The new tenant moved in on Saturday.|新房客在星期六搬了進來。
landlord|n.|房東，將房屋或土地出租給別人的人。|Our landlord fixed the leaking tap yesterday.|房東昨天修好了漏水的水龍頭。
partial|adj.|部分的，指只有一部分，並非全部。|We received a partial refund for the canceled trip.|行程取消後，我們拿到部分退款。
rent|n.|租金，租用房子或物品所付的費用。|Does the rent include water and electricity?|房租包含水電費嗎？
option|n.|選項、可選擇的做法。|Taking the train is our cheapest option.|搭火車是我們最省錢的選擇。
measure|v.|測量，找出長度、大小或數量等數值。|Please measure the width of the desk.|請量一下書桌的寬度。
license|n.|執照、許可證，證明依法獲准做某件事。|My sister just got her driver's license.|我姊姊剛拿到駕照。
thorough|adj.|徹底的，仔細到不遺漏細節的。|The mechanic gave my bike a thorough check.|技師替我的腳踏車做了徹底的檢查。
strive|v.|努力、力求，為達成目標而盡力。|We strive to make every visitor feel welcome.|我們努力讓每位訪客都感到賓至如歸。
negative|adj.|負面的、消極的，也可表示否定的。|One negative comment should not ruin your day.|別讓一句負面評論毀了你一整天的心情。`,
`sin|n.|罪、罪過，違反宗教或道德規範的行為。|In the story, the king believes that greed is a sin.|故事裡的國王認為貪婪是一種罪過。
widowed|adj.|喪偶的，指配偶已經過世的。|Her widowed father joined a local hiking club.|她喪偶的父親加入了當地的登山社。
appoint|v.|任命、指派某人擔任特定職務。|The principal will appoint a new team leader.|校長將任命一位新組長。
accuse|v.|指控、控告某人做了錯事，常接 of。|You should never accuse anyone of cheating without proof.|沒有證據就不該指控別人作弊。
assault|n.|襲擊，指對他人的暴力攻擊。|A witness reported the assault to the police.|一位目擊者向警方通報了這起攻擊事件。
alcohol|n.|酒精，也可泛指含酒精的飲料。|This fruit drink contains no alcohol.|這款果汁飲料不含酒精。
despise|v.|鄙視、厭惡，帶有強烈的輕視之意。|I despise people who bully others for fun.|我鄙視那些以欺負別人為樂的人。
criticism|n.|批評、評論，指對缺點或表現提出意見。|Her useful criticism helped me improve my speech.|她中肯的批評幫助我改進了演講。
comfort|v.|安慰，讓難過或擔心的人感到好一些。|I tried to comfort my friend after the game.|比賽結束後，我試著安慰朋友。
version|n.|版本，也可指對同一事件的不同說法。|I prefer the original version of this song.|我比較喜歡這首歌的原版。
meanwhile|adv.|與此同時，用來連接同時發生的事情。|Dad cooked dinner. Meanwhile, I set the table.|爸爸在煮晚餐，同時我在擺碗筷。
instinctively|adv.|本能地，未經思考就自然做出反應。|I instinctively closed my eyes when the ball flew at me.|球朝我飛來時，我本能地閉上雙眼。
jury|n.|陪審團，在法庭上聽取證據並作出裁決的團體。|The jury listened carefully to both sides.|陪審團仔細聆聽雙方的說法。
despair|n.|絕望，覺得完全失去希望的心情。|A kind message lifted her out of despair.|一則暖心的訊息讓她走出絕望。
sensible|adj.|明智的、合理的，指有良好判斷力的。|Bringing a raincoat was a sensible choice.|帶雨衣是明智的選擇。
moral|adj.|道德的，與判斷是非善惡有關的。|The story raises a difficult moral question.|這個故事提出了一個棘手的道德問題。
sway|v.|左右、影響他人的想法，也可指搖擺。|A powerful speech can sway public opinion.|一場有說服力的演講能左右輿論。
verdict|n.|裁決，特別指陪審團就案件作出的決定。|The courtroom fell silent as the jury announced its verdict.|陪審團宣布裁決時，法庭裡一片寂靜。
victory|n.|勝利，表示在競爭或比賽中獲勝。|Our team celebrated its first victory of the season.|我們隊慶祝本季的首場勝利。
definitely|adv.|肯定地、一定，表示十分確定。|I will definitely come back to this island.|我一定會再來這座島。`
].map(group=>group.split('\n').map(line=>{
 const [word,pos,meaning,en,zh]=line.split('|')
 return {word,pos,meaning,en,zh}
}))
