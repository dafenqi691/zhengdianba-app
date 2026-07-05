const screens = [...document.querySelectorAll('.screen')];
const appShell = document.querySelector('.app-shell');
const topbar = document.querySelector('.topbar');
const quizContent = document.querySelector('#quizContent');
const progressBar = document.querySelector('#progressBar');
const progressText = document.querySelector('#progressText');
const toast = document.querySelector('#toast');
const placeholderImage = 'assets/zhengdianba-logo-cropped.png';
const betaPassword = '4321';
let historyStack = ['homeScreen'];
let quizIndex = 0;
const answers = {};
let servingCount = 1;
let partySize = 4;
let favoriteFilter = 'all';
let exploreQuery = '';
let tonightPlan = [];
let useTonightPlan = false;
let favorites = loadFavorites();
let commentsByDrink = loadComments();
let likedComments = loadLikedComments();
let likeCounts = loadLikeCounts();
let userRecipes = [];
try { localStorage.removeItem('zhengdianba-user-recipes'); } catch { /* local preview can restrict storage */ }
const partyTasteCycle = ['奶感','果味','茶感','清爽','低度','烈感'];
const partyNames = ['璐','凯','米','予','森','乔','阿','南'];
let partyMembers = [
  { name:'璐', taste:'奶感', ready:true },
  { name:'凯', taste:'果味', ready:true },
  { name:'米', taste:'低度', ready:true },
  { name:'+', taste:'待加入', ready:false }
];
let partySelectedTags = new Set(['微甜','低气泡','酒感轻']);

function initBetaGate(){
  const gate = document.querySelector('#betaGate');
  const form = document.querySelector('#betaGateForm');
  const input = document.querySelector('#betaPassword');
  const error = document.querySelector('#betaGateError');
  const unlocked = localStorage.getItem('zhengdianba-beta-unlocked') === '1';
  const unlock = () => {
    gate?.classList.add('unlocked');
    appShell?.classList.remove('is-locked');
  };
  if (unlocked) unlock();
  form?.addEventListener('submit', event => {
    event.preventDefault();
    if ((input?.value || '').trim() === betaPassword) {
      localStorage.setItem('zhengdianba-beta-unlocked', '1');
      unlock();
    } else {
      if (error) error.textContent = '密码不对，再试一下';
      input?.select();
    }
  });
}

initBetaGate();

const recipeCatalog = [
  { no:0, name:'椰云夜航', base:'威士忌', tags:['奶感','咖啡','微甜'], ingredients:['威士忌','厚椰乳','黑咖啡','冰块'], formula:'威士忌30ml＋厚椰乳80ml＋黑咖啡60ml＋冰块，搅匀即饮。', degree:'约 9°', image:'assets/recipes/detail/yeyun-yehang.jpg', cardImage:'assets/recipes/card/yeyun-yehang.jpg', color:'coconut', likes:'0', badge:'96% 好喝' },
  { no:1, name:'白兰地酸', base:'白兰地', tags:['清爽','酸甜','气泡'], ingredients:['白兰地','苏打水','柠檬','冰块'], formula:'白兰地50ml＋苏打水100ml＋1个柠檬挤汁＋冰块。', degree:'约 10°', image:'assets/recipes/detail/bailandi-suan.jpg', cardImage:'assets/recipes/card/bailandi-suan.jpg', color:'orange', likes:'0', badge:'经典酸感' },
  { no:2, name:'西瓜嗨棒', base:'白兰地', tags:['果味','清爽','低度'], ingredients:['白兰地','西瓜','苏打水'], formula:'白兰地50ml＋西瓜捣碎＋苏打水补满。', degree:'约 7°', image:'assets/recipes/detail/xigua-highball.jpg', cardImage:'assets/recipes/card/xigua-highball.jpg', color:'berry', likes:'0', badge:'夏天热门' },
  { no:3, name:'可乐白兰地', base:'白兰地', tags:['气泡','烈感','经典'], ingredients:['白兰地','可乐','柠檬片'], formula:'白兰地50ml＋可乐补满＋柠檬片。', degree:'约 9°', image:'assets/recipes/detail/kele-bailandi.jpg', cardImage:'assets/recipes/card/kele-bailandi.jpg', color:'tea', likes:'0', badge:'不踩雷' },
  { no:4, name:'葡萄白兰地', base:'白兰地', tags:['果味','甜感'], ingredients:['白兰地','葡萄汁','冰块'], formula:'白兰地50ml＋葡萄汁100ml，摇匀加冰。', degree:'约 10°', image:'assets/recipes/detail/putao-bailandi.jpg', cardImage:'assets/recipes/card/putao-bailandi.jpg', color:'berry', likes:'0', badge:'果香浓' },
  { no:5, name:'青桔白兰地', base:'白兰地', tags:['清爽','酸甜'], ingredients:['白兰地','青柠味水溶C'], formula:'白兰地50ml＋青柠味水溶C 100ml。', degree:'约 10°', image:'assets/recipes/detail/qingju-bailandi.jpg', cardImage:'assets/recipes/card/qingju-bailandi.jpg', color:'green', likes:'0', badge:'青桔清爽' },
  { no:6, name:'自由古巴', base:'白朗姆', tags:['气泡','经典','清爽'], ingredients:['白朗姆','可乐','青柠汁'], formula:'白朗姆50ml＋可乐180ml＋青柠汁15ml。', degree:'约 8°', image:'assets/recipes/detail/ziyou-guba.jpg', cardImage:'assets/recipes/card/ziyou-guba.jpg', color:'tea', likes:'0', badge:'经典之选' },
  { no:7, name:'椰汁朗姆', base:'白朗姆', tags:['奶感','清爽','椰香'], ingredients:['白朗姆','椰汁','柠檬'], formula:'白朗姆50ml＋椰汁180ml＋半颗柠檬挤汁。', degree:'约 7°', image:'assets/recipes/detail/yezi-langmu.jpg', cardImage:'assets/recipes/card/yezi-langmu.jpg', color:'coconut', likes:'0', badge:'椰香轻盈' },
  { no:8, name:'止痛药', base:'白朗姆', tags:['果味','奶感','热带'], ingredients:['白朗姆','菠萝汁','橙汁','椰奶'], formula:'白朗姆45ml＋菠萝汁60ml＋橙汁15ml＋椰奶15ml。', degree:'约 9°', image:'assets/recipes/detail/zhitongyao.jpg', cardImage:'assets/recipes/card/zhitongyao.jpg', color:'orange', likes:'0', badge:'热带温柔' },
  { no:9, name:'落日飞车', base:'白朗姆', tags:['果味','气泡','甜感'], ingredients:['白朗姆','橙汁','葡萄汽水'], formula:'白朗姆50ml＋橙汁至八分满＋葡萄汽水补满。', degree:'约 7°', image:'assets/recipes/detail/luori-feiche.jpg', cardImage:'assets/recipes/card/luori-feiche.jpg', color:'orange', likes:'0', badge:'落日感' },
  { no:10, name:'加州之恋', base:'白朗姆', tags:['果味','清爽','气泡'], ingredients:['白朗姆','橙汁','气泡水','柠檬片'], formula:'白朗姆45ml＋橙汁90ml＋气泡水50ml＋柠檬片。', degree:'约 8°', image:'assets/recipes/detail/jiazhou-zhilian.jpg', cardImage:'assets/recipes/card/jiazhou-zhilian.jpg', color:'orange', likes:'0', badge:'海岸微风' },
  { no:11, name:'螺丝起子', base:'伏特加', tags:['果味','经典'], ingredients:['伏特加','橙汁','薄荷叶'], formula:'伏特加50ml＋橙汁补满＋薄荷叶。', degree:'约 8°', image:'assets/recipes/detail/luosi-qizi.jpg', cardImage:'assets/recipes/card/luosi-qizi.jpg', color:'orange', likes:'0', badge:'经典好入口' },
  { no:12, name:'青柠伏特加', base:'伏特加', tags:['清爽','酸甜'], ingredients:['伏特加','青柠味水溶C','葡萄冰球'], formula:'伏特加50ml＋青柠味水溶C补满＋葡萄冰球。', degree:'约 8°', image:'assets/recipes/detail/qingning-futejia.jpg', cardImage:'assets/recipes/card/qingning-futejia.jpg', color:'green', likes:'0', badge:'清冽' },
  { no:13, name:'莓莓乳酸菌', base:'伏特加', tags:['果味','奶感','酸甜'], ingredients:['伏特加','莓桃汁','养乐多'], formula:'伏特加50ml＋莓桃汁100ml＋养乐多1瓶。', degree:'约 8°', image:'assets/recipes/detail/meimei-rusuanjun.jpg', cardImage:'assets/recipes/card/meimei-rusuanjun.jpg', color:'berry', likes:'0', badge:'本周上升' },
  { no:14, name:'绝对日落', base:'伏特加', tags:['果味','甜感','气泡'], ingredients:['伏特加','橙汁','葡萄气泡水'], formula:'伏特加30ml＋橙汁60ml＋葡萄气泡水补满。', degree:'约 6°', image:'assets/recipes/detail/juedui-riluo.jpg', cardImage:'assets/recipes/card/juedui-riluo.jpg', color:'orange', likes:'0', badge:'橙色落日' },
  { no:15, name:'柠檬红茶', base:'伏特加', tags:['茶感','清爽','酸甜'], ingredients:['伏特加','柠檬茶','柠檬片'], formula:'伏特加50ml＋柠檬茶100ml＋柠檬片。', degree:'约 9°', image:'assets/recipes/detail/ningmeng-hongcha.jpg', cardImage:'assets/recipes/card/ningmeng-hongcha.jpg', color:'tea', likes:'0', badge:'茶香醒脑' },
  { no:16, name:'金醉柠茶', base:'金酒', tags:['茶感','清爽','酸甜'], ingredients:['金酒','冻柠茶','柠檬片'], formula:'金酒50ml＋冻柠茶150ml＋柠檬片。', degree:'约 8°', image:'assets/recipes/detail/jinzui-ningcha.jpg', cardImage:'assets/recipes/card/jinzui-ningcha.jpg', color:'tea', likes:'0', badge:'冻柠茶感' },
  { no:17, name:'椰林飘香', base:'金酒', tags:['果味','奶感','热带'], ingredients:['金酒','凤梨汁','椰子水'], formula:'金酒30ml＋凤梨汁50ml＋椰子水补满。', degree:'约 5°', image:'assets/recipes/detail/yelin-piaoxiang.jpg', cardImage:'assets/recipes/card/yelin-piaoxiang.jpg', color:'coconut', likes:'0', badge:'热带椰风' },
  { no:18, name:'葡萄金', base:'金酒', tags:['果味','清爽','气泡'], ingredients:['金酒','葡萄汁','气泡水'], formula:'金酒30ml＋葡萄汁100ml＋气泡水补满。', degree:'约 6°', image:'assets/recipes/detail/putao-jin.jpg', cardImage:'assets/recipes/card/putao-jin.jpg', color:'green', likes:'0', badge:'葡萄清甜' },
  { no:19, name:'吉姆雷特', base:'金酒', tags:['清爽','酸感','烈感'], ingredients:['金酒','柠檬汁','冰块'], formula:'金酒40ml＋柠檬汁15ml，加冰摇匀。', degree:'烈感', image:'assets/recipes/detail/jimu-leite.jpg', cardImage:'assets/recipes/card/jimu-leite.jpg', color:'green', likes:'0', badge:'锋利经典' },
  { no:20, name:'迈阿密沙滩', base:'金酒', tags:['果味','奶感','低度'], ingredients:['金酒','养乐多','气泡水'], formula:'金酒30ml＋养乐多100ml＋气泡水补满。', degree:'约 5°', image:'assets/recipes/detail/maiami-shatan.jpg', cardImage:'assets/recipes/card/maiami-shatan.jpg', color:'orange', likes:'0', badge:'假日感' },
  { no:21, name:'教父', base:'威士忌', tags:['烈感','经典','微甜'], ingredients:['威士忌','杏仁利口酒'], formula:'威士忌50ml＋杏仁利口酒20ml。', degree:'烈感', image:'assets/recipes/detail/jiaofu.jpg', cardImage:'assets/recipes/card/jiaofu.jpg', color:'tea', likes:'0', badge:'烟熏深沉' },
  { no:22, name:'嗨棒', base:'威士忌', tags:['清爽','气泡','经典'], ingredients:['威士忌','苏打水','柠檬角'], formula:'威士忌50ml＋苏打水1瓶＋柠檬角。', degree:'约 7°', image:'assets/recipes/detail/highball.jpg', cardImage:'assets/recipes/card/highball.jpg', color:'tea', likes:'0', badge:'气泡轻盈' },
  { no:23, name:'纽约酸', base:'威士忌', tags:['酸甜','烈感','层次'], ingredients:['威士忌','红石榴糖浆','青柠汁'], formula:'威士忌50ml＋红石榴糖浆15ml＋青柠汁30ml。', degree:'烈感', image:'assets/recipes/detail/niuyue-suan.jpg', cardImage:'assets/recipes/card/niuyue-suan.jpg', color:'berry', likes:'0', badge:'红色层次' },
  { no:25, name:'曼哈顿', base:'威士忌', tags:['烈感','经典','微甜'], ingredients:['威士忌','红味美思','冰块'], formula:'威士忌50ml＋红味美思20ml，加冰搅拌。', degree:'烈感', image:'assets/recipes/detail/manhadun.jpg', cardImage:'assets/recipes/card/manhadun.jpg', color:'tea', likes:'0', badge:'纽约优雅' },
  { no:26, name:'斗牛士', base:'龙舌兰', tags:['果味','烈感','热带'], ingredients:['龙舌兰','菠萝汁','青柠汁'], formula:'龙舌兰50ml＋菠萝汁100ml＋青柠汁15ml。', degree:'约 10°', image:'assets/recipes/detail/douniushi.jpg', cardImage:'assets/recipes/card/douniushi.jpg', color:'orange', likes:'0', badge:'热情果敢' },
  { no:27, name:'龙舌兰炸弹', base:'龙舌兰', tags:['烈感','气泡','刺激'], ingredients:['龙舌兰','红牛'], formula:'龙舌兰50ml＋红牛补满；高度刺激，少量饮用。', degree:'烈感', image:'assets/recipes/detail/longshe-lan-zhadan.jpg', cardImage:'assets/recipes/card/longshe-lan-zhadan.jpg', color:'orange', likes:'0', badge:'少量饮用' },
  { no:28, name:'青绿', base:'龙舌兰', tags:['清爽','气泡','低度'], ingredients:['龙舌兰','青瓜汁','苏打水'], formula:'龙舌兰50ml＋青瓜汁150ml＋苏打水补满。', degree:'约 7°', image:'assets/recipes/detail/qinglv.jpg', cardImage:'assets/recipes/card/qinglv.jpg', color:'green', likes:'0', badge:'青瓜清爽' },
  { no:30, name:'葡萄龙舌兰', base:'龙舌兰', tags:['果味','酸甜','烈感'], ingredients:['龙舌兰','葡萄汁','柠檬片'], formula:'龙舌兰50ml＋葡萄汁100ml＋柠檬片。', degree:'约 10°', image:'assets/recipes/detail/putao-longshelan.jpg', cardImage:'assets/recipes/card/putao-longshelan.jpg', color:'green', likes:'0', badge:'果香热烈' },
  { no:31, name:'汾香茉莉', base:'汾酒', tags:['茶感','清爽','国风'], ingredients:['黄盖汾','茉莉花茶','蜂蜜'], formula:'黄盖汾30ml＋茉莉花茶100ml＋蜂蜜10g。', degree:'约 7°', image:'assets/recipes/detail/fenxiang-moli.jpg', cardImage:'assets/recipes/card/fenxiang-moli.jpg', color:'tea', likes:'0', badge:'清香茉莉' },
  { no:32, name:'霸王茶汾', base:'汾酒', tags:['茶感','奶感','国风'], ingredients:['黄盖汾','旺仔牛奶','乌龙茶'], formula:'黄盖汾30ml＋旺仔牛奶90ml＋乌龙茶90ml。', degree:'约 6°', image:'assets/recipes/detail/bawang-cha-fen.jpg', cardImage:'assets/recipes/card/bawang-cha-fen.jpg', color:'tea', likes:'0', badge:'奶茶感' },
  { no:33, name:'汾酒汤力', base:'汾酒', tags:['清爽','气泡','国风'], ingredients:['汾酒','汤力水'], formula:'汾酒30ml＋汤力水90ml。', degree:'约 8°', image:'assets/recipes/detail/fenjiu-tangli.jpg', cardImage:'assets/recipes/card/fenjiu-tangli.jpg', color:'green', likes:'0', badge:'轻扬气泡' },
  { no:34, name:'国风莫吉托', base:'汾酒', tags:['清爽','茶感','国风'], ingredients:['黄盖汾','青柠汁','薄荷叶','苏打水'], formula:'黄盖汾45ml＋青柠汁20ml＋薄荷叶8片＋苏打水补满。', degree:'约 8°', image:'assets/recipes/detail/guofeng-mojito.jpg', cardImage:'assets/recipes/card/guofeng-mojito.jpg', color:'green', likes:'0', badge:'东方清韵' },
  { no:35, name:'汾酒炸弹', base:'汾酒', tags:['烈感','气泡','国风'], ingredients:['黄盖汾','啤酒'], formula:'黄盖汾30ml＋啤酒半杯；酒精负荷高，谨慎饮用。', degree:'烈感', image:'assets/recipes/detail/fenjiu-zhadan.jpg', cardImage:'assets/recipes/card/fenjiu-zhadan.jpg', color:'tea', likes:'0', badge:'谨慎饮用' },
  { no:44, name:'茉莉百利甜', base:'百利甜', tags:['奶感','茶感','甜感'], ingredients:['茉莉花茶','百利甜'], formula:'茉莉花茶＋百利甜，约1:1。', degree:'约 6°', image:'assets/recipes/detail/moli-bailitian.jpg', cardImage:'assets/recipes/card/moli-bailitian.jpg', color:'coconut', likes:'0', badge:'丝滑香甜' }
];

recipeCatalog.push(
  { no:24, name:'生锈钉', base:'威士忌', tags:['烈感','经典','微甜'], ingredients:['威士忌','蜂蜜酒','冰块'], formula:'威士忌50ml＋蜂蜜酒20ml，加冰搅拌。', degree:'烈感', image:'assets/recipes/new/shengxiu-ding.png', cardImage:'assets/recipes/new/shengxiu-ding.png', color:'tea', likes:'0', badge:'烟熏甜感' },
  { no:29, name:'鸽子', base:'龙舌兰', tags:['清爽','酸甜','气泡'], ingredients:['龙舌兰','葡萄柚汁','盐边杯'], formula:'龙舌兰50ml＋葡萄柚汁100ml，盐边杯。', degree:'约 9°', image:'assets/recipes/new/gezi.png', cardImage:'assets/recipes/new/gezi.png', color:'orange', likes:'0', badge:'柚香清爽' },
  { no:36, name:'国风长岛冰茶', base:'汾酒', tags:['茶感','烈感','国风'], ingredients:['黄盖汾','可乐','柠檬汁'], formula:'黄盖汾30ml＋可乐150ml＋柠檬汁15ml。', degree:'约 8°', image:'assets/recipes/new/guofeng-changdao-bingcha.png', cardImage:'assets/recipes/new/guofeng-changdao-bingcha.png', color:'tea', likes:'0', badge:'国风茶感' },
  { no:37, name:'汾酒椰香', base:'汾酒', tags:['奶感','国风','椰香'], ingredients:['黄盖汾','椰奶','椰子片'], formula:'黄盖汾50ml＋椰奶80ml＋椰子片。', degree:'约 10°', image:'assets/recipes/new/fenjiu-yexiang.png', cardImage:'assets/recipes/new/fenjiu-yexiang.png', color:'coconut', likes:'0', badge:'椰香汾韵' },
  { no:38, name:'汾酒雪梨', base:'汾酒', tags:['清爽','甜感','国风'], ingredients:['黄盖汾','冰糖雪梨饮料'], formula:'黄盖汾30ml＋冰糖雪梨饮料90ml。', degree:'约 7°', image:'assets/recipes/new/fenjiu-xueli.png', cardImage:'assets/recipes/new/fenjiu-xueli.png', color:'green', likes:'0', badge:'梨香轻甜' },
  { no:39, name:'汾酒西柚', base:'汾酒', tags:['酸甜','清爽','国风'], ingredients:['黄盖汾','西柚水溶C'], formula:'黄盖汾30ml＋西柚水溶C 90ml。', degree:'约 7°', image:'assets/recipes/new/fenjiu-xiyou.png', cardImage:'assets/recipes/new/fenjiu-xiyou.png', color:'orange', likes:'0', badge:'西柚微苦' },
  { no:40, name:'杏花微醺', base:'汾酒', tags:['茶感','清爽','气泡'], ingredients:['黄盖汾','茉莉花茶','雪碧'], formula:'黄盖汾30ml＋茉莉花茶120ml＋雪碧150ml。', degree:'约 5°', image:'assets/recipes/new/xinghua-weixun.png', cardImage:'assets/recipes/new/xinghua-weixun.png', color:'tea', likes:'0', badge:'杏花轻盈' },
  { no:41, name:'清泉茉莉', base:'汾酒', tags:['茶感','清爽','酸甜'], ingredients:['黄盖汾','青柠汁','苏打水','糖浆'], formula:'黄盖汾40ml＋青柠汁20ml＋苏打水200ml＋糖浆10ml。', degree:'约 7°', image:'assets/recipes/new/qingquan-moli.png', cardImage:'assets/recipes/new/qingquan-moli.png', color:'green', likes:'0', badge:'茉莉清冽' },
  { no:42, name:'奶香杏花', base:'汾酒', tags:['奶感','酸甜','国风'], ingredients:['黄盖汾','椰奶','养乐多','桂花干'], formula:'黄盖汾30ml＋椰奶100ml＋养乐多1瓶＋桂花干。', degree:'约 5°', image:'assets/recipes/new/naixiang-xinghua.png', cardImage:'assets/recipes/new/naixiang-xinghua.png', color:'coconut', likes:'0', badge:'奶香国风' },
  { no:43, name:'冰火两重天', base:'汾酒', tags:['茶感','烈感','国风'], ingredients:['黄盖汾','冰红茶','柠檬片'], formula:'黄盖汾50ml＋冰红茶150ml＋柠檬3片。', degree:'约 10°', image:'assets/recipes/new/binghuo-liangchongtian.png', cardImage:'assets/recipes/new/binghuo-liangchongtian.png', color:'tea', likes:'0', badge:'茶酒碰撞' },
  { no:45, name:'可可奶百利甜', base:'百利甜', tags:['奶感','甜感','可可'], ingredients:['可可奶','百利甜'], formula:'可可奶＋百利甜，约5:1。', degree:'约 4°', image:'assets/recipes/new/kekonai-bailitian.png', cardImage:'assets/recipes/new/kekonai-bailitian.png', color:'coconut', likes:'0', badge:'甜品感' },
  { no:46, name:'美式百利甜', base:'百利甜', tags:['咖啡','奶感','微甜'], ingredients:['美式咖啡','百利甜'], formula:'美式咖啡＋百利甜，约2:1。', degree:'约 6°', image:'assets/recipes/new/meishi-bailitian.png', cardImage:'assets/recipes/new/meishi-bailitian.png', color:'tea', likes:'0', badge:'咖啡顺滑' },
  { no:47, name:'椰子水百利甜', base:'百利甜', tags:['奶感','椰香','低度'], ingredients:['椰子水','百利甜'], formula:'椰子水＋百利甜，约5:1。', degree:'约 4°', image:'assets/recipes/new/yezi-shui-bailitian.png', cardImage:'assets/recipes/new/yezi-shui-bailitian.png', color:'coconut', likes:'0', badge:'椰香轻甜' },
  { no:48, name:'红茶椰子水百利甜', base:'百利甜', tags:['茶感','奶感','低度'], ingredients:['红茶椰子水','百利甜'], formula:'红茶椰子水＋百利甜，约4:1。', degree:'约 5°', image:'assets/recipes/new/hongcha-yezi-shui-bailitian.png', cardImage:'assets/recipes/new/hongcha-yezi-shui-bailitian.png', color:'tea', likes:'0', badge:'茶椰顺滑' },
  { no:49, name:'青稞普洱百利甜', base:'百利甜', tags:['茶感','奶感','微甜'], ingredients:['青稞普洱茶','百利甜'], formula:'青稞普洱茶＋百利甜，约3:1。', degree:'约 5°', image:'assets/recipes/new/qingke-puer-bailitian.png', cardImage:'assets/recipes/new/qingke-puer-bailitian.png', color:'tea', likes:'0', badge:'普洱奶感' },
  { no:50, name:'牛奶酒酿百利甜', base:'百利甜', tags:['奶感','甜感','酒酿'], ingredients:['牛奶酒酿饮品','百利甜'], formula:'牛奶酒酿饮品＋百利甜，约3:1。', degree:'约 5°', image:'assets/recipes/new/niunai-jiuniang-bailitian.png', cardImage:'assets/recipes/new/niunai-jiuniang-bailitian.png', color:'coconut', likes:'0', badge:'酒酿甜香' },
  { no:51, name:'椰奶百利甜', base:'百利甜', tags:['奶感','甜感','椰香'], ingredients:['椰奶','百利甜'], formula:'椰奶＋百利甜，约3:1。', degree:'约 6°', image:'assets/recipes/new/yenai-bailitian.png', cardImage:'assets/recipes/new/yenai-bailitian.png', color:'coconut', likes:'0', badge:'椰奶甜酒' },
  { no:52, name:'王老吉百利甜', base:'百利甜', tags:['甜感','草本','低度'], ingredients:['王老吉','百利甜'], formula:'王老吉＋百利甜，约5:1。', degree:'约 4°', image:'assets/recipes/new/wanglaoji-bailitian.png', cardImage:'assets/recipes/new/wanglaoji-bailitian.png', color:'orange', likes:'0', badge:'草本甜感' },
  { no:53, name:'乌龙冰奶', base:'百利甜', tags:['茶感','奶感','微甜'], ingredients:['百利甜','伏特加','纯牛奶','乌龙茶'], formula:'百利甜40ml＋伏特加20ml＋纯牛奶60ml＋乌龙茶补满。', degree:'约 8°', image:'assets/recipes/new/wulong-bingnai.png', cardImage:'assets/recipes/new/wulong-bingnai.png', color:'coconut', likes:'0', badge:'冰奶茶感' },
  { no:54, name:'伏特加葡萄特调', base:'伏特加', tags:['果味','酸甜','清爽'], ingredients:['伏特加','葡萄冰','水溶C','葡萄汁'], formula:'葡萄冰＋水溶C＋伏特加＋葡萄汁，冰杯直兑。', degree:'约 8°', image:'assets/recipes/new/futejia-putao-tetiao.png', cardImage:'assets/recipes/new/futejia-putao-tetiao.png', color:'berry', likes:'0', badge:'葡萄爆款' },
  { no:55, name:'少女百利甜', base:'百利甜', tags:['奶感','果味','甜感'], ingredients:['葡萄乌龙茶','旺仔牛奶','草莓百利甜'], formula:'葡萄乌龙茶至六分满＋旺仔牛奶至八分满＋草莓百利甜补满。', degree:'约 5°', image:'assets/recipes/new/shaonv-bailitian.png', cardImage:'assets/recipes/new/shaonv-bailitian.png', color:'berry', likes:'0', badge:'少女甜感' },
  { no:56, name:'青苹果白朗姆', base:'白朗姆', tags:['清爽','果味','气泡'], ingredients:['白朗姆','水溶C','苹果汽水'], formula:'水溶C约七分满＋白朗姆30ml＋苹果汽水补满。', degree:'约 6°', image:'assets/recipes/new/qingpingguo-bailangmu.png', cardImage:'assets/recipes/new/qingpingguo-bailangmu.png', color:'green', likes:'0', badge:'青苹果气泡' },
  { no:57, name:'冰岛', base:'伏特加', tags:['清爽','甜感','蓝色'], ingredients:['冰糖雪梨','伏特加','蓝橙力娇酒'], formula:'冰糖雪梨约六分满＋伏特加25ml＋蓝橙力娇酒25ml。', degree:'约 8°', image:'assets/recipes/new/bingdao.png', cardImage:'assets/recipes/new/bingdao.png', color:'green', likes:'0', badge:'冰感蓝调' },
  { no:58, name:'橙香茉莉伏特加', base:'伏特加', tags:['茶感','果味','清爽'], ingredients:['茉莉花茶','橙汁','伏特加'], formula:'茉莉花茶200ml＋橙汁60ml＋伏特加45ml。', degree:'约 7°', image:'assets/recipes/new/chengxiang-moli-futejia.png', cardImage:'assets/recipes/new/chengxiang-moli-futejia.png', color:'orange', likes:'0', badge:'橙香花茶' },
  { no:59, name:'二锅头果粒橙', base:'二锅头', tags:['果味','烈感','气泡'], ingredients:['二锅头','果粒橙','葡萄汽水'], formula:'二锅头＋果粒橙＋葡萄汽水；建议从1:2:2起调。', degree:'烈感', image:'assets/recipes/new/erguotou-guolicheng.png', cardImage:'assets/recipes/new/erguotou-guolicheng.png', color:'orange', likes:'0', badge:'平价上头' },
  { no:60, name:'江小白·尼罗河黄昏', base:'江小白', tags:['果味','甜感','低度'], ingredients:['江小白','橙汁','葡萄汁','车厘子'], formula:'40°江小白50ml＋橙汁80ml＋葡萄汁30ml＋车厘子1颗。', degree:'约 8°', image:'assets/recipes/new/jiangxiaobai-niluohe-huanghun.png', cardImage:'assets/recipes/new/jiangxiaobai-niluohe-huanghun.png', color:'orange', likes:'0', badge:'黄昏果香' }
);

recipeCatalog.forEach(drink => { drink.likes = '0'; });

const drinkCatalog = Object.fromEntries(recipeCatalog.map(drink => [drink.name, drink]));

function loadFavorites(){
  try { return JSON.parse(localStorage.getItem('zhengdianba-favorites') || '[]'); }
  catch { return []; }
}

function persistFavorites(){
  try { localStorage.setItem('zhengdianba-favorites', JSON.stringify(favorites)); }
  catch { /* file preview can restrict storage in some browsers */ }
}

function loadComments(){
  try { return JSON.parse(localStorage.getItem('zhengdianba-comments') || '{}'); }
  catch { return {}; }
}

function persistComments(){
  try { localStorage.setItem('zhengdianba-comments', JSON.stringify(commentsByDrink)); }
  catch { /* file preview can restrict storage in some browsers */ }
}

function loadLikedComments(){
  try { return new Set(JSON.parse(localStorage.getItem('zhengdianba-liked-comments') || '[]')); }
  catch { return new Set(); }
}

function persistLikedComments(){
  try { localStorage.setItem('zhengdianba-liked-comments', JSON.stringify([...likedComments])); }
  catch { /* file preview can restrict storage in some browsers */ }
}

function loadLikeCounts(){
  try { return JSON.parse(localStorage.getItem('zhengdianba-like-counts') || '{}'); }
  catch { return {}; }
}

function persistLikeCounts(){
  try { localStorage.setItem('zhengdianba-like-counts', JSON.stringify(likeCounts)); }
  catch { /* file preview can restrict storage in some browsers */ }
}

function parseLikeCount(value){
  const text = String(value || '0').trim().toLowerCase();
  const number = Number(text.replace(/[^\d.]/g, '')) || 0;
  return Math.round(number * (text.includes('k') ? 1000 : 1));
}

function likeCountFor(drink){
  return Math.max(0, Number(likeCounts[drink.name] ?? parseLikeCount(drink.likes)));
}

function likeLabelFor(drink){
  return likeCountFor(drink).toLocaleString('zh-CN');
}

function setLikeCount(drink, value){
  likeCounts[drink.name] = Math.max(0, value);
  persistLikeCounts();
}

function sortedByHeat(items = recipeCatalog){
  return [...items].sort((a,b) => (likeCountFor(b) - likeCountFor(a)) || ((a.no || 999) - (b.no || 999)) || a.name.localeCompare(b.name, 'zh-CN'));
}

function loadUserRecipes(){
  try { return JSON.parse(localStorage.getItem('zhengdianba-user-recipes') || '[]'); }
  catch { return []; }
}

function persistUserRecipes(){
  try { localStorage.setItem('zhengdianba-user-recipes', JSON.stringify(userRecipes)); }
  catch { /* file preview can restrict storage in some browsers */ }
}

const quiz = [
  { key: 'base', eyebrow: '先定个大方向', title: '你想喝起来像什么？', hint: '跟着第一感觉选，别想太久', options: [['奶呼呼的','顺滑、柔软、没有攻击性'],['果汁一样','酸甜、好入口'],['茶感清爽','干净、不容易腻'],['像一杯酒','酒感明确，今晚认真喝']] },
  { key: 'sweet', eyebrow: '甜度选择', title: '今晚想要多甜？', hint: '参考日常奶茶的甜度就好', options: [['不要甜','清冽、干爽'],['三分甜','有一点点甜味'],['五分甜','刚好好入口'],['全甜选手','快乐最重要']] },
  { key: 'bubble', eyebrow: '口感选择', title: '要不要冒泡？', hint: '气泡会让酒感更清爽，也更明显', options: [['不要气泡','柔和、顺滑'],['一点点','轻微刺激感'],['气泡拉满','清爽带劲']] },
  { key: 'strength', eyebrow: '酒精度选择', title: '今晚想喝到什么程度？', hint: '请量力而行，慢慢喝更好喝', options: [['浅浅微醺','3–6°，聊天不耽误'],['刚刚好','7–12°，有点感觉'],['认真喝一杯','13°+，酒感更明显']] },
  { key: 'people', eyebrow: '最后一题', title: '今晚几个人喝？', hint: '采购清单会自动换算成够喝的份量', options: [['就我一个','安静地整一杯'],['两个人','刚好分享'],['3–4 个人','朋友小聚'],['5–8 个人','今晚热闹一点']] }
];

function showScreen(id, push = true) {
  screens.forEach(s => s.classList.toggle('active', s.id === id));
  topbar.style.display = id === 'homeScreen' ? 'flex' : 'none';
  const navVisible = ['homeScreen','partyScreen','exploreScreen','profileScreen'].includes(id);
  document.querySelector('.bottom-nav').style.display = navVisible ? 'flex' : 'none';
  appShell.classList.toggle('nav-visible', navVisible);
  if (push && historyStack.at(-1) !== id) historyStack.push(id);
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.screen === id));
  if (id === 'homeScreen') renderHomeInspiration();
  if (id === 'partyScreen') renderPartyMode();
  if (id === 'profileScreen') renderFavorites();
  if (id === 'exploreScreen') { renderExploreFeed(); updateExploreFavorites(); }
  if (id === 'resultScreen' || id === 'recipeScreen' || id === 'catalogRecipeScreen') updateFavoriteButtons();
  appShell.scrollTop = 0;
}

function renderQuiz() {
  const q = quiz[quizIndex];
  progressBar.style.width = `${((quizIndex + 1) / quiz.length) * 100}%`;
  progressText.textContent = `${quizIndex + 1} / ${quiz.length}`;
  quizContent.innerHTML = `<div class="quiz-body"><p class="eyebrow">${q.eyebrow}</p><h1>${q.title}</h1><p>${q.hint}</p><div class="options">${q.options.map((o,i)=>`<button class="option ${answers[q.key]===i?'selected':''}" data-value="${i}"><span>${o[0]}<small>${o[1]}</small></span><b>○</b></button>`).join('')}</div></div><button class="next-button" disabled>${quizIndex === quiz.length-1 ? '生成我的酒单' : '下一题 →'}</button>`;
  const next = quizContent.querySelector('.next-button');
  quizContent.querySelectorAll('.option').forEach(btn => btn.addEventListener('click', () => {
    answers[q.key] = Number(btn.dataset.value);
    quizContent.querySelectorAll('.option').forEach(b => { b.classList.toggle('selected', b===btn); b.querySelector('b').textContent = b===btn?'●':'○'; });
    next.disabled = false;
    next.style.opacity = '1';
  }));
  next.style.opacity = answers[q.key] === undefined ? '.35' : '1';
  next.disabled = answers[q.key] === undefined;
  next.addEventListener('click', () => {
    if (quizIndex < quiz.length - 1) { quizIndex++; renderQuiz(); }
    else { servingCount = [1,2,4,6][answers.people] || 1; updateRecipeQuantities(); selectExploreDrink('椰云夜航', makeSummary()); }
  });
}

function makeSummary(){
  const bases=['奶感','果香','茶感','酒感'];
  const sweets=['不甜','微甜','甜度刚好','快乐全甜'];
  const bubbles=['不冒泡','微微气泡','气泡感拉满'];
  return `${bases[answers.base]}、${sweets[answers.sweet]}、${bubbles[answers.bubble]}。已按 ${servingCount} 人份为你计算好采购量。`;
}

const productRules = [
  ['威士忌', { brand:'杰克丹尼 / 三得利角瓶', spec:'50 ml 小瓶优先；多人买 200 ml 更划算', pack:50, price:25, options:[[50,25],[200,69],[500,139]], label:'基酒', shape:'bottle' }],
  ['白兰地', { brand:'张裕金奖白兰地 / 任意小瓶白兰地', spec:'50 ml 小瓶优先；多人可买 350 ml', pack:50, price:18, options:[[50,18],[350,45],[700,78]], label:'基酒', shape:'bottle' }],
  ['白朗姆', { brand:'百加得白朗姆 / 摩根船长白朗姆', spec:'50 ml 小瓶或 200 ml 分享装', pack:50, price:22, options:[[50,22],[200,58],[750,108]], label:'基酒', shape:'bottle' }],
  ['伏特加', { brand:'绝对伏特加 / 斯米诺伏特加', spec:'50 ml 小瓶优先；多人买 200 ml 更划算', pack:50, price:20, options:[[50,20],[200,55],[500,99]], label:'基酒', shape:'bottle' }],
  ['金酒', { brand:'孟买蓝宝石 / 必富达金酒', spec:'50 ml 小瓶或 200 ml 分享装', pack:50, price:25, options:[[50,25],[200,60],[700,129]], label:'基酒', shape:'bottle' }],
  ['龙舌兰', { brand:'豪帅银标 / 任意银龙舌兰', spec:'50 ml 小瓶优先；多人买 200 ml', pack:50, price:28, options:[[50,28],[200,78],[750,168]], label:'基酒', shape:'bottle' }],
  ['黄盖汾', { brand:'黄盖玻汾 53°', spec:'125 ml 小瓶；多人买 475 ml 更划算', pack:125, price:18, options:[[125,18],[475,55]], label:'基酒', shape:'bottle' }],
  ['汾酒', { brand:'黄盖玻汾 / 出口汾', spec:'125 ml 小瓶；多人买 475 ml 更划算', pack:125, price:18, options:[[125,18],[475,55]], label:'基酒', shape:'bottle' }],
  ['百利甜', { brand:'百利甜原味 / 草莓味百利甜', spec:'50 ml 小瓶优先；多人买 200 ml', pack:50, price:18, options:[[50,18],[200,68],[700,138]], label:'奶酒', shape:'bottle' }],
  ['厚椰乳', { brand:'菲诺厚椰乳', spec:'200 ml 白色方盒包装', pack:200, price:8, label:'奶感', image:'assets/fino-coconut-milk-real.png', shape:'carton' }],
  ['椰乳', { brand:'菲诺厚椰乳', spec:'200 ml 白色方盒包装', pack:200, price:8, label:'奶感', image:'assets/fino-coconut-milk-real.png', shape:'carton' }],
  ['椰奶', { brand:'椰树椰汁 / 菲诺厚椰乳', spec:'245 ml 罐装或 200 ml 盒装', pack:245, price:7, label:'椰香', shape:'carton' }],
  ['椰汁', { brand:'椰树椰汁 / 特种兵椰汁', spec:'245 ml 罐装', pack:245, price:7, label:'椰香', shape:'can' }],
  ['椰子水', { brand:'唯他可可 / UFC 椰子水', spec:'330 ml 盒装', pack:330, price:10, label:'椰香', shape:'carton' }],
  ['黑咖啡', { brand:'UCC BLACK 无糖咖啡', spec:'275 g 黑金罐装', pack:275, price:8, label:'咖啡', image:'assets/ucc-black-real.jpg', shape:'can' }],
  ['咖啡', { brand:'UCC BLACK / COSTA 美式咖啡', spec:'无糖黑咖啡更稳', pack:275, price:8, label:'咖啡', image:'assets/ucc-black-real.jpg', shape:'can' }],
  ['苏打水', { brand:'屈臣氏苏打水 / 怡泉苏打水', spec:'330 ml 瓶装，冷藏区常见', pack:330, price:6, label:'气泡', shape:'can' }],
  ['气泡水', { brand:'元气森林气泡水 / 屈臣氏苏打水', spec:'330–480 ml，选无糖更清爽', pack:480, price:6, label:'气泡', shape:'can' }],
  ['葡萄气泡水', { brand:'元气森林葡萄气泡水 / 葡萄味水溶C', spec:'480 ml 瓶装', pack:480, price:6, label:'气泡', shape:'can' }],
  ['葡萄汽水', { brand:'芬达葡萄 / 美年达葡萄', spec:'500 ml 瓶装', pack:500, price:5, label:'气泡', shape:'can' }],
  ['汤力水', { brand:'屈臣氏汤力水 / 怡泉汤力水', spec:'330 ml 罐装或瓶装', pack:330, price:7, label:'气泡', shape:'can' }],
  ['可乐', { brand:'可口可乐 / 百事可乐', spec:'500 ml 瓶装，冷藏更好喝', pack:500, price:4, label:'气泡', shape:'can' }],
  ['红牛', { brand:'红牛维生素饮料', spec:'250 ml 罐装；少量饮用', pack:250, price:7, label:'提神', shape:'can' }],
  ['橙汁', { brand:'味全每日C / 农夫山泉 NFC 橙汁', spec:'300–450 ml，选 100% 果汁更稳', pack:300, price:8, label:'果汁', shape:'carton' }],
  ['葡萄汁', { brand:'味全葡萄汁 / 汇源葡萄汁', spec:'300–450 ml，颜色越深越出片', pack:300, price:8, label:'果汁', shape:'carton' }],
  ['菠萝汁', { brand:'都乐菠萝汁 / 汇源菠萝汁', spec:'250–300 ml 盒装', pack:300, price:8, label:'果汁', shape:'carton' }],
  ['凤梨汁', { brand:'都乐凤梨汁 / 农夫山泉 NFC 凤梨混合汁', spec:'250–300 ml 盒装', pack:300, price:8, label:'果汁', shape:'carton' }],
  ['西瓜', { brand:'便利店鲜切西瓜', spec:'一盒鲜切西瓜，压碎出汁', pack:1, price:12, label:'鲜果', shape:'fruit' }],
  ['莓桃汁', { brand:'味全莓桃汁 / 农夫山泉混合果汁', spec:'300–450 ml 瓶装', pack:300, price:8, label:'果味', shape:'carton' }],
  ['青瓜汁', { brand:'每日鲜语青瓜汁 / 现榨青瓜汁', spec:'找不到可用黄瓜水替代', pack:300, price:8, label:'清爽', shape:'carton' }],
  ['柠檬茶', { brand:'维他柠檬茶 / 统一冰红茶柠檬味', spec:'250–500 ml 盒装或瓶装', pack:500, price:5, label:'茶感', shape:'carton' }],
  ['冻柠茶', { brand:'维他冻柠茶 / 统一柠檬红茶', spec:'500 ml 冷藏瓶装', pack:500, price:6, label:'茶感', shape:'carton' }],
  ['茉莉花茶', { brand:'东方树叶茉莉花茶 / 茶π茉莉花茶', spec:'500 ml 瓶装；无糖更清爽', pack:500, price:5, label:'茶感', shape:'carton' }],
  ['乌龙茶', { brand:'东方树叶乌龙茶 / 三得利乌龙茶', spec:'500 ml 无糖茶', pack:500, price:5, label:'茶感', shape:'carton' }],
  ['养乐多', { brand:'养乐多 / 味全活性乳酸菌', spec:'100 ml 小瓶，一杯一瓶最省心', pack:100, price:3, label:'乳酸菌', shape:'bottle' }],
  ['旺仔牛奶', { brand:'旺仔牛奶', spec:'125 ml 小罐或 245 ml 罐装', pack:125, price:5, label:'奶感', shape:'can' }],
  ['蜂蜜', { brand:'小瓶蜂蜜 / 便利店蜂蜜条', spec:'10 g 蜂蜜条更好控制', pack:10, price:2, label:'甜味', shape:'sachet' }],
  ['红石榴糖浆', { brand:'红石榴糖浆 / 石榴汁替代', spec:'便利店少见，可用石榴汁少量替代', pack:100, price:12, label:'糖浆', shape:'bottle' }],
  ['杏仁利口酒', { brand:'杏仁利口酒 / 杏仁糖浆替代', spec:'便利店少见，原型按小瓶采购估算', pack:50, price:22, label:'利口酒', shape:'bottle' }],
  ['红味美思', { brand:'红味美思 / 甜型味美思', spec:'便利店少见，建议酒类专柜补买', pack:50, price:22, label:'味美思', shape:'bottle' }],
  ['柠檬汁', { brand:'鲜柠檬 / 浓缩柠檬汁', spec:'半颗柠檬约 15 ml，一颗约 30 ml', pack:30, price:3, label:'酸味', shape:'fruit' }],
  ['青柠汁', { brand:'青柠 / 青柠汁', spec:'半颗青柠约 15 ml，一颗约 30 ml', pack:30, price:4, label:'酸味', shape:'fruit' }],
  ['柠檬', { brand:'新鲜柠檬', spec:'1 个可切片也可挤汁', pack:1, price:3, label:'鲜果', shape:'fruit' }],
  ['青柠', { brand:'新鲜青柠', spec:'1 个可切角也可挤汁', pack:1, price:4, label:'鲜果', shape:'fruit' }],
  ['薄荷叶', { brand:'新鲜薄荷叶 / 薄荷糖浆替代', spec:'便利店少见，可不加或用薄荷糖替代', pack:1, price:6, label:'香草', shape:'fruit' }]
];

function ruleForIngredient(name){
  const found = productRules.find(([key]) => name.includes(key) || key.includes(name));
  return found ? found[1] : { brand:name, spec:'按便利店现有品牌购买，可用同口味替代', pack:300, price:6, label:'材料', shape:'carton' };
}

function amountForIngredient(drink, ingredient){
  const text = drink.formula || '';
  const escaped = ingredient.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = text.match(new RegExp(`${escaped}[^\\d]*(\\d+)\\s*(ml|g|片|瓶|个|颗|杯|盒|罐)`, 'i')) || text.match(new RegExp(`(\\d+)\\s*(ml|g|片|瓶|个|颗|杯|盒|罐)[^＋，。；;]*${escaped}`, 'i'));
  if (match) return { value:Number(match[1]), unit:match[2] };
  if (/补满|至八分满|一瓶|1瓶/.test(text) && /水|汽水|可乐|茶|汁|奶|椰|红牛/.test(ingredient)) return { value:180, unit:'ml' };
  if (/冰块|冰杯/.test(ingredient)) return { value:1, unit:'杯' };
  if (/柠檬片|薄荷叶/.test(ingredient)) return { value:1, unit:'份' };
  return { value:/酒|伏特加|金酒|朗姆|白兰地|龙舌兰|汾|威士忌|百利甜/.test(ingredient) ? 50 : 100, unit:'ml' };
}

function buildShoppingItems(drink){
  const names = [...new Set(drink.ingredients.filter(item => !/冰块/.test(item)))];
  const liquidItems = names.map(name => {
    const amount = amountForIngredient(drink, name);
    const rule = ruleForIngredient(name);
    const total = amount.value * servingCount;
    const isMl = amount.unit === 'ml' || amount.unit === 'g';
    const purchase = choosePurchase(rule, isMl ? total : servingCount);
    const count = purchase.count;
    const qtyText = isMl ? `${amount.value} ${amount.unit} × ${servingCount}` : `${amount.value}${amount.unit} × ${servingCount}`;
    return {
      name,
      title: rule.brand,
      spec: `${qtyText} · ${rule.spec}`,
      label: rule.label,
      price: purchase.price,
      count,
      purchase,
      amount,
      rule,
      image: rule.image
    };
  });
  return [
    ...liquidItems,
    { name:'冰杯', title:'袋装食用冰 / 便利店冰杯', spec:`冰杯 × ${servingCount} · 选可直接饮用的食用冰`, label:'这杯必须加冰', price:6 * servingCount, rule:{ shape:'ice' } },
    { name:'杯', title:'透明带盖冰杯', spec:`500 ml × ${servingCount} · 有冰杯可不用另买冰`, label:'边走边喝', price:3 * servingCount, rule:{ shape:'cup' } }
  ];
}

function choosePurchase(rule, required){
  if (!rule.options?.length) {
    const count = Math.max(1, Math.ceil(required / Math.max(1, rule.pack)));
    return { count, price: rule.price * count, label:`${rule.pack} ml × ${count}` };
  }
  let best = null;
  for (const [size, price] of rule.options) {
    const count = Math.max(1, Math.ceil(required / size));
    const totalPrice = price * count;
    const candidate = { count, price:totalPrice, label:`${size} ml × ${count}`, size };
    if (!best || candidate.price < best.price || (candidate.price === best.price && candidate.size < best.size)) best = candidate;
  }
  return best;
}

function updateRecipeQuantities(drink = currentDrink()){
  const items = buildShoppingItems(drink);
  const budget = items.reduce((sum,item) => sum + item.price, 0);
  document.querySelector('#servingLabel').textContent = `${servingCount} 人份`;
  const servingStepperValue = document.querySelector('#servingStepperValue');
  if (servingStepperValue) servingStepperValue.textContent = servingCount;
  document.querySelector('#totalBudget').textContent = `约 ¥${budget}`;
  document.querySelector('#buyBudget').textContent = `预计约 ¥${budget} →`;
  renderNightPlanStatus(drink);
  return { items, budget };
}

function tonightPlanItems(fallbackDrink = currentDrink()){
  if (!useTonightPlan || !tonightPlan.length) return [{ drink:fallbackDrink, count:servingCount }];
  return tonightPlan
    .map(item => ({ drink:drinkCatalog[item.name], count:item.count }))
    .filter(item => item.drink && item.count > 0);
}

function renderNightPlanStatus(fallbackDrink = currentDrink()){
  const status = document.querySelector('#nightPlanStatus');
  if (!status) return;
  if (!useTonightPlan || !tonightPlan.length) {
    status.textContent = `当前会生成「${fallbackDrink.name}」× ${servingCount} 杯。想喝多款，就先加入今晚酒单。`;
    return;
  }
  const totalCups = tonightPlan.reduce((sum,item) => sum + item.count, 0);
  status.textContent = `已选 ${tonightPlan.length} 款 / ${totalCups} 杯：${tonightPlan.map(item => `${item.name}×${item.count}`).join('、')}`;
}

function addToTonightPlan(drink = currentDrink()){
  useTonightPlan = true;
  const item = tonightPlan.find(entry => entry.name === drink.name);
  if (item) item.count += servingCount;
  else tonightPlan.push({ name:drink.name, count:servingCount });
  renderNightPlanStatus(drink);
  showToast(`已加入「${drink.name}」${servingCount} 杯`);
}

function clearTonightPlan(){
  tonightPlan = [];
  useTonightPlan = false;
  renderNightPlanStatus(currentDrink());
  showToast('今晚酒单已清空');
}

function currentDrink(){
  const inRecipe = document.querySelector('#recipeScreen').classList.contains('active');
  const inCatalogRecipe = document.querySelector('#catalogRecipeScreen')?.classList.contains('active');
  const name = inRecipe ? document.querySelector('#recipeTitle')?.textContent.trim() : inCatalogRecipe ? document.querySelector('#catalogRecipeTitle').textContent.trim() : document.querySelector('.result-card h2').textContent.trim();
  return drinkCatalog[name] || drinkCatalog['椰云夜航'];
}

function toggleFavorite(drink = currentDrink()){
  const index = favorites.findIndex(item => item.name === drink.name);
  if (index >= 0) {
    favorites.splice(index, 1);
    setLikeCount(drink, likeCountFor(drink) - 1);
    showToast(`已取消收藏「${drink.name}」`);
  } else {
    favorites.unshift({...drink, savedAt:new Date().toISOString()});
    setLikeCount(drink, likeCountFor(drink) + 1);
    showToast(`已收藏到「喝过好喝」`);
  }
  persistFavorites();
  updateFavoriteButtons();
  updateExploreFavorites();
  renderFavorites();
  renderHomeInspiration();
}

function updateExploreFavorites(){
  document.querySelectorAll('[data-explore-favorite]').forEach(button => {
    const drink = drinkCatalog[button.dataset.exploreFavorite];
    const saved = favorites.some(item => item.name === button.dataset.exploreFavorite);
    button.classList.toggle('saved', saved);
    button.textContent = `${saved ? '♥' : '♡'} ${drink ? likeLabelFor(drink) : '0'}`;
  });
}

function renderExploreFeed(){
  const feed = document.querySelector('#exploreFeed');
  if (!feed) return;
  const activeFilter = document.querySelector('[data-explore-filter].active')?.dataset.exploreFilter || 'all';
  const query = exploreQuery.trim().toLowerCase();
  const matchesSearch = drink => {
    if (!query) return true;
    return [drink.name, drink.base, drink.degree, drink.formula, ...drink.tags, ...drink.ingredients].join(' ').toLowerCase().includes(query);
  };
  const visibleCatalog = sortedByHeat(recipeCatalog).filter(drink => (activeFilter === 'all' || drink.tags.includes(activeFilter)) && matchesSearch(drink));
  feed.innerHTML = visibleCatalog.map((drink,index) => {
    const size = ['tall','medium','short'][index % 3];
    const saved = favorites.some(item => item.name === drink.name);
    return `
      <article class="feed-card ${drink.color || 'coconut'}-card" data-explore-tags="${drink.tags.join(' ')}">
        <button class="feed-cover ${size}" data-explore-open="${drink.name}">
          <img src="${drink.image || drink.cardImage || placeholderImage}" alt="${drink.name}酒品卡封面" loading="lazy" decoding="async" />
          <span class="feed-badge">${drink.badge || '好评酒单'}</span>
          <strong>${drink.name}</strong>
          <small>${drink.tags.slice(0,2).join(' · ')} · ${drink.degree}</small>
        </button>
        <div class="feed-info">
          <p>${drink.ingredients.slice(0,3).join(' · ')}</p>
          <button data-explore-favorite="${drink.name}">${saved ? '♥' : '♡'} ${likeLabelFor(drink)}</button>
        </div>
      </article>
    `;
  }).join('') || `<div class="explore-empty"><b>没搜到这类酒</b><p>换个原料关键词试试，比如：伏特加、椰乳、苏打水。</p></div>`;
}

function renderHomeInspiration(){
  const grid = document.querySelector('#inspirationGrid');
  if (!grid) return;
  const picks = sortedByHeat(recipeCatalog).slice(0, 2);
  grid.innerHTML = picks.map(drink => {
    const saved = favorites.some(item => item.name === drink.name);
    return `
      <button class="inspiration-card ${drink.color || 'green'}" data-home-drink="${drink.name}">
        <span class="inspiration-art"><i></i><b></b></span>
        <span class="inspiration-copy"><small>${drink.tags.slice(0,2).join(' · ')}</small><strong>${drink.name}</strong><em>${saved ? '♥' : '♡'} ${likeLabelFor(drink)}</em></span>
      </button>
    `;
  }).join('');
}

function resultMoodForDrink(drink){
  const tags = drink.tags || [];
  const text = [drink.name, drink.base, ...tags].join(' ');
  const has = word => text.includes(word);
  if (has('烈感')) return { keyword:'认真开场', description:'酒感更明确，适合慢慢喝，不赶时间。' };
  if (has('茶感') || has('国风') || /茶|汾/.test(text)) return { keyword:has('国风') ? '东方微醺' : '清醒偷闲', description:'茶香把酒感压得更顺，适合边聊边喝。' };
  if (has('奶感')) return { keyword:'软着陆', description:'奶感顺滑，甜度柔和，像把疲惫放进杯子里。' };
  if (has('热带')) return { keyword:'热带出逃', description:'果香和冰感更明显，适合从日常里开溜。' };
  if (has('果味')) return { keyword:'甜美上头', description:'果味更靠前，好入口但也别喝太快。' };
  if (has('气泡')) return { keyword:'轻快冒泡', description:'气泡把酒感托起来，清爽、有劲。' };
  if (has('清爽')) return { keyword:'清爽回魂', description:'干净利落，不容易腻，适合第一杯。' };
  if (has('经典')) return { keyword:'稳稳不踩雷', description:'经典组合，熟悉又可靠。' };
  return { keyword:'刚好这一杯', description:'不用纠结，便利店走一圈就能配齐。' };
}

function selectExploreDrink(name, summary){
  const drink = drinkCatalog[name];
  if (!drink) return;
  const mood = resultMoodForDrink(drink);
  document.querySelector('#resultHeadline').innerHTML = `今晚，<br />适合<span>${mood.keyword}</span>`;
  document.querySelector('.result-card h2').textContent = drink.name;
  document.querySelector('.result-card p').textContent = `${drink.tags.join(' · ')} · ${drink.degree}`;
  document.querySelector('#resultSummary').textContent = summary || `${mood.description} ${drink.formula || drink.ingredients.join(' × ')} 便利店就能配齐。`;
  const visual = document.querySelector('.photo-featured');
  visual.className = `featured-drink photo-featured drink-${drink.color}`;
  const visualImage = visual.querySelector('img');
  visualImage.src = drink.image || drink.cardImage || placeholderImage;
  visualImage.alt = `${drink.name}酒品图`;
  visualImage.style.display = 'block';
  const tags = visual.querySelectorAll('.ingredient-tag');
  tags.forEach((tag,index) => {
    const ingredient = drink.ingredients[index];
    tag.style.display = ingredient ? 'block' : 'none';
    if (ingredient) tag.textContent = ingredient.replace(/东方树叶|菲诺|杰克丹尼|UCC/g,'').trim();
  });
  updateFavoriteButtons();
  showScreen('resultScreen');
}

function itemVisual(item){
  if (item.image) return `<img class="product-image" src="${item.image}" alt="${item.title}包装图" />`;
  if (item.rule?.shape === 'ice') return '<span class="ice-product">ICE</span>';
  if (item.rule?.shape === 'cup') return '<span class="cup-product">杯</span>';
  const label = item.name.length > 3 ? item.name.slice(0,2) : item.name;
  return `<span class="generic-product ${item.rule?.shape || 'carton'}">${label}</span>`;
}

function renderShoppingList(items){
  document.querySelector('#shoppingCount').textContent = `${items.length} 件`;
  document.querySelector('#shoppingList').innerHTML = items.map(item => `
    <li>
      ${itemVisual(item)}
      <div><b>${item.title}</b><small>${item.spec}${item.purchase ? ` · 建议买 ${item.purchase.label}` : ''}</small><label>推荐品牌 · ${item.label}</label></div>
      <em>约 ¥${item.price}</em>
    </li>
  `).join('');
}

function renderMeasurePanels(drink, items){
  const pourItems = items.filter(item => item.amount && item.amount.unit === 'ml').slice(0,3);
  document.querySelector('#packageMeasurePanel').innerHTML = `
    <p class="measure-tip">不用心算。每做一杯，照着包装剩余比例倒；没有同品牌时，按同容量包装估算。</p>
    ${pourItems.map(item => {
      const fraction = Math.min(.95, item.amount.value / item.rule.pack);
      const fifth = Math.max(1, Math.min(5, Math.round(fraction * 5)));
      return `<div class="pour-row"><div class="pack-shape ${item.rule.shape || 'carton'}"><i style="--fill:${Math.round(fraction * 100)}%"></i><b>${fifth}/5</b></div><div><strong>${item.name}倒约 ${fifth}/5 包装</strong><small>${item.rule.pack} ml 常见包装，实际按口味微调</small></div></div>`;
    }).join('')}
    <p class="tolerance-note">家饮不用追求实验室精度，前后差一小口不会影响整体风味。</p>
  `;
  document.querySelector('#cupMeasurePanel').innerHTML = `
    <div class="cup-visual"><i></i><span class="cup-line l1">${pourItems[0]?.name || '基酒'}到这里</span><span class="cup-line l2">${pourItems[1]?.name || '主饮'}到这里</span><span class="cup-line l3">${pourItems[2]?.name || '补满'}到这里</span></div>
    <ol><li>冰块先装到杯子的八分满</li><li>${pourItems[0]?.name || '基酒'}先倒到杯底约一指高</li><li>加入${pourItems[1]?.name || '主饮'}到杯高约三分之一</li><li>${pourItems[2] ? `最后加${pourItems[2].name}` : '最后用气泡/茶/果汁'}补到杯高约一半到七分满，搅匀</li></ol>
  `;
  document.querySelector('#mlMeasurePanel').innerHTML = `
    <div class="precision-ratio">${pourItems.map((item,index) => `<span><b>${item.amount.value}</b><small>ml ${item.name}</small></span>${index < pourItems.length - 1 ? '<i>+</i>' : ''}`).join('')}</div>
    <p class="measure-tip">有带刻度的冰杯或量杯时使用。倒完后搅拌约 8 秒。</p>
  `;
}

function renderComboList(drink){
  const main = drink.ingredients.slice(0,3);
  const comboA = main.map(name => ruleForIngredient(name).brand.split('/')[0].trim()).join(' × ');
  const comboB = main.map(name => {
    const brands = ruleForIngredient(name).brand.split('/');
    return (brands[1] || brands[0]).trim();
  }).join(' × ');
  const comboC = main.map(name => name).join(' × ');
  const combos = [
    [comboA, '最贴近当前推荐，复刻成功率最高', 0],
    [comboB, '买不到首选品牌时，用这套替代更稳', 0],
    [comboC, '只按品类购买，适合临时在便利店凑材料', 0]
  ];
  document.querySelector('#comboList').innerHTML = combos.map((combo,index) => `
    <article class="combo-card ${index === 0 ? 'winner' : ''}">
      <i>TOP ${index + 1}</i>
      <div><b>${combo[0]}</b><small>${combo[1]}</small><span>★ ${(4.8 - index * .1).toFixed(1)} · ${combo[2].toLocaleString('zh-CN')} 人做过</span></div>
      <button class="combo-vote" data-votes="${combo[2]}">我用这套 <em>${combo[2].toLocaleString('zh-CN')}</em></button>
    </article>
  `).join('');
}

function defaultCommentsFor(drink){
  const [first, second, third] = drink.ingredients;
  return [
    {
      id:`${drink.name}-default-1`,
      author:'便利店实验员',
      text:`如果买不到推荐品牌，可以先按 ${first || '基酒'} 少一点、${second || '主饮'} 多一点来调，入口会更稳。`,
      likes:0,
      createdAt:'2026-06-25T00:00:00.000Z'
    },
    {
      id:`${drink.name}-default-2`,
      author:'路过整一杯',
      text:`我会先加满冰，再把 ${third || second || '补充饮料'} 最后倒进去。没有量杯时看杯中高度，比硬抠毫升更好操作。`,
      likes:0,
      createdAt:'2026-06-25T00:00:01.000Z'
    }
  ];
}

function escapeHTML(value){
  return String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
}

function commentsForDrink(drink){
  if (!commentsByDrink[drink.name]) commentsByDrink[drink.name] = defaultCommentsFor(drink);
  return commentsByDrink[drink.name];
}

function renderComments(drink){
  const comments = commentsForDrink(drink).slice().sort((a,b) => (b.likes - a.likes) || new Date(b.createdAt) - new Date(a.createdAt));
  document.querySelector('#commentCount').textContent = `${comments.length} 条`;
  document.querySelector('#commentList').innerHTML = comments.map(comment => `
    <article class="comment-card" data-comment-id="${comment.id}">
      <button class="comment-like ${likedComments.has(comment.id) ? 'voted' : ''}" data-comment-like="${comment.id}">${likedComments.has(comment.id) ? '♥' : '♡'} ${comment.likes}</button>
      <strong>${escapeHTML(comment.author)}</strong>
      <p>${escapeHTML(comment.text)}</p>
      <small>${comment.likes} 人觉得有用 · 按点赞排序</small>
    </article>
  `).join('');
}

function renderRecipeScreen(drink = currentDrink()){
  const stats = updateRecipeQuantities(drink);
  const goodRate = drink.badge?.match(/\d+/)?.[0] || '96';
  const copies = likeCountFor(drink);
  document.querySelector('#recipeImage').src = drink.image || drink.cardImage || placeholderImage;
  document.querySelector('#recipeImage').alt = `${drink.name}酒品图`;
  document.querySelector('#recipeIndex').textContent = `NO. ${String(drink.no || 0).padStart(2,'0')}`;
  document.querySelector('#recipeCaption').textContent = drink.ingredients.slice(0,3).join(' · ').toUpperCase();
  document.querySelector('#recipeSubtitle').textContent = drink.tags.join(' · ');
  document.querySelector('#recipeTitle').textContent = drink.name;
  document.querySelector('#recipeGoodRate').textContent = `${goodRate}% 好喝`;
  document.querySelector('#recipeCopies').textContent = `${copies.toLocaleString('zh-CN')} 次复刻`;
  document.querySelector('#recipeDegree').textContent = drink.degree;
  document.querySelector('#tasteGoodRate').textContent = `${goodRate}%`;
  document.querySelector('#tasteBadRate').textContent = `${100 - Number(goodRate)}%`;
  renderShoppingList(stats.items);
  renderMeasurePanels(drink, stats.items);
  renderComboList(drink);
  renderComments(drink);
  updateFavoriteButtons();
  showScreen('recipeScreen');
}

function showCatalogRecipe(drink = currentDrink()){
  document.querySelector('#catalogRecipeImage').src = drink.image || drink.cardImage || placeholderImage;
  document.querySelector('#catalogRecipeImage').alt = `${drink.name}详情图`;
  document.querySelector('#catalogRecipeBase').textContent = `${String(drink.base || '便利店调酒').toUpperCase()} · NO. ${String(drink.no || 0).padStart(2,'0')}`;
  document.querySelector('#catalogRecipeTitle').textContent = drink.name;
  document.querySelector('#catalogRecipeMeta').textContent = `${drink.tags.join(' · ')} · ${drink.degree}`;
  document.querySelector('#catalogRecipeFormula').textContent = drink.formula || drink.ingredients.join('＋');
  document.querySelector('#catalogRecipeIngredients').innerHTML = drink.ingredients.map(item => `<span>${item}</span>`).join('');
  showScreen('catalogRecipeScreen');
}

function updateFavoriteButtons(){
  const drink = currentDrink();
  const saved = favorites.some(item => item.name === drink.name);
  const resultButton = document.querySelector('#favoriteResult');
  const recipeButton = document.querySelector('#favoriteRecipe');
  const catalogRecipeButton = document.querySelector('#favoriteCatalogRecipe');
  if (resultButton) {
    resultButton.classList.toggle('saved', saved);
    resultButton.querySelector('b').textContent = saved ? '已收藏这杯' : '收藏这杯';
    resultButton.querySelector('i').textContent = saved ? '已收藏' : '收藏';
  }
  if (recipeButton) {
    recipeButton.classList.toggle('saved', saved);
  }
  if (catalogRecipeButton) {
    catalogRecipeButton.classList.toggle('saved', saved);
    catalogRecipeButton.querySelector('b').textContent = saved ? '已收藏这杯' : '收藏这杯';
    catalogRecipeButton.querySelector('i').textContent = saved ? '已收藏' : '收藏';
  }
}

const archivePersonas = [
  { name:'便利店浪漫主义', color:'#a98cff', tags:['奶感','甜感','椰香'], note:'在平凡的日子里，寻找调味生活的方式。', moods:['慢热','聊天','一点点勇敢'] },
  { name:'夜晚观察员', color:'#2a2b25', tags:['烈感','经典'], note:'在夜色里，更容易看清自己。', moods:['冷静','慢饮','清醒'] },
  { name:'微醺哲学家', color:'#ff8a3d', tags:['茶感','国风'], note:'喝酒是为了，更好地思考人生。', moods:['松弛','回味','一点东方'] },
  { name:'低糖快乐主义', color:'#ff8ab8', tags:['清爽','低度','气泡'], note:'开心就好，明天再说。', moods:['轻快','无负担','好入口'] },
  { name:'情绪收藏家', color:'#85d878', tags:['果味','酸甜'], note:'收集每一种今天的心情。', moods:['果香','明亮','想拍照'] },
  { name:'都市逃离计划', color:'#74a8ff', tags:['热带','蓝色'], note:'选第一盒，再回来生活。', moods:['出逃','冒泡','海风'] }
];

function personaForDrink(drink){
  return archivePersonas.find(persona => persona.tags.some(tag => drink.tags.includes(tag))) || archivePersonas[0];
}

function archiveDrinkPlan(drink){
  return tonightPlanItems(drink);
}

function renderArchive(drink = currentDrink()){
  const persona = personaForDrink(drink);
  const plan = archiveDrinkPlan(drink);
  const totalCups = plan.reduce((sum,item) => sum + item.count, 0);
  const multiDrink = plan.length > 1;
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}-${String(drink.no || 1).padStart(2,'0')}`;
  document.querySelector('#archiveNo').textContent = `NO. ${stamp}`;
  document.querySelector('#archivePersona').textContent = multiDrink ? `${totalCups} 杯整点计划` : totalCups > 1 ? `${drink.name} × ${totalCups} 杯` : persona.name;
  document.querySelector('#archivePersonaText').textContent = multiDrink ? `今晚选了 ${plan.length} 款酒，共 ${totalCups} 杯。系统按你的真实选择生成酒单。` : totalCups > 1 ? `今晚只喝这一款，已按 ${totalCups} 杯为你整理。` : persona.note;
  document.querySelector('#archiveOrb').style.setProperty('--archive-color', persona.color);
  const moods = multiDrink ? [...new Set(plan.flatMap(item => item.drink.tags))].slice(0,3) : persona.moods;
  document.querySelector('#archiveMoodTags').innerHTML = moods.map(tag => `<span>${tag}</span>`).join('');
  document.querySelector('#archiveDrinkList').innerHTML = plan.map(({drink:item,count},index) => `<li><b>${String(index + 1).padStart(2,'0')}</b><span>${item.name}</span><em>${count} 杯</em></li>`).join('');
  document.querySelector('#archiveNote').textContent = multiDrink ? `“今晚不是随机拼凑，是你亲手选好的 ${totalCups} 杯。”` : totalCups > 1 ? `“${drink.name} 已按 ${totalCups} 杯算好，照着买就行。”` : `“${drink.name}，适合今晚的你。喝得慢一点，记得多加冰。”`;
  document.querySelector('#archiveDate').textContent = now.toLocaleString('zh-CN', { year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit' }).replace(/\//g,'/');
  showScreen('archiveScreen');
}

function syncPartySize(){
  while (partyMembers.length < partySize) {
    const index = partyMembers.length;
    partyMembers.push({
      name: partyNames[index] || '友',
      taste: partyTasteCycle[index % partyTasteCycle.length],
      ready: index < partySize - 1
    });
  }
  partyMembers = partyMembers.slice(0, partySize);
  if (partyMembers.length && partyMembers.every(member => member.ready)) partyMembers[partyMembers.length - 1].ready = false;
}

function normalizedPartyTags(){
  return [...partySelectedTags].map(tag => {
    if (tag === '低气泡') return '清爽';
    if (tag === '酒感轻') return '低度';
    if (tag === '微甜') return '甜感';
    return tag;
  });
}

function renderPartyMode(){
  syncPartySize();
  const readyCount = partyMembers.filter(member => member.ready).length;
  const percent = Math.round((readyCount / Math.max(1, partySize)) * 100);
  document.querySelector('#partyCount').textContent = partySize;
  document.querySelector('#partyGenerate b').textContent = `${partySize} 人份 →`;
  document.querySelector('#partyProgressText').textContent = `已有 ${readyCount} / ${partySize} 人完成口味`;
  document.querySelector('#partyProgressPercent').textContent = `${percent}%`;
  document.querySelector('#partyProgressBar').style.width = `${percent}%`;
  document.querySelector('#partyMembers').innerHTML = partyMembers.map((member,index) => `
    <button class="${member.ready ? '' : 'waiting'}" data-party-member="${index}">
      ${member.name}
      <small>${member.taste}</small>
    </button>
  `).join('');
  document.querySelectorAll('[data-party-tag]').forEach(button => {
    button.classList.toggle('active', partySelectedTags.has(button.dataset.partyTag));
  });
}

function partyRecommendedDrink(){
  const memberTags = partyMembers.filter(member => member.ready).map(member => member.taste);
  const tags = [...normalizedPartyTags(), ...memberTags];
  return sortedByHeat(recipeCatalog).find(drink => tags.some(tag => drink.tags.includes(tag) || drink.ingredients.includes(tag))) || drinkCatalog['椰云夜航'];
}

function renderPartyResult(){
  servingCount = partySize;
  const drink = partyRecommendedDrink();
  updateRecipeQuantities(drink);
  selectExploreDrink(drink.name, `综合 ${partySize} 人口味，今晚推荐 ${drink.tags.slice(0,3).join('、')}。已生成 ${partySize} 人份采购量。`);
}

function renderFavorites(){
  const list = document.querySelector('#favoriteList');
  if (!list) return;
  const query = (document.querySelector('#favoriteSearch')?.value || '').trim().toLowerCase();
  const filtered = favorites.filter(item => {
    const matchesFilter = favoriteFilter === 'all' || item.tags.includes(favoriteFilter);
    const haystack = [item.name, ...item.tags, ...item.ingredients].join(' ').toLowerCase();
    return matchesFilter && haystack.includes(query);
  });
  document.querySelector('#favoriteCount').textContent = `${favorites.length} 杯`;
  list.innerHTML = filtered.map((item,index) => `
    <article class="favorite-item" data-favorite-name="${item.name}">
      <div class="favorite-art ${item.color || ''}">${item.image ? `<img src="${item.image}" alt="${item.name}插图" loading="lazy" decoding="async" />` : '<i></i>'}</div>
      <div class="favorite-info"><small>喝过好喝 · ${item.degree}</small><h2>${item.name}</h2><p>${item.ingredients.join(' × ')}</p><div>${item.tags.map(tag=>`<span>${tag}</span>`).join('')}</div></div>
      <button class="remove-favorite" data-remove-favorite="${item.name}" aria-label="取消收藏 ${item.name}">×</button>
      <button class="open-favorite" data-open-favorite="${item.name}">查看配方 →</button>
    </article>`).join('');
  const empty = document.querySelector('#favoriteEmpty');
  empty.classList.toggle('visible', filtered.length === 0);
  empty.querySelector('h2').textContent = favorites.length && !filtered.length ? '没搜到这杯' : '还没有收藏';
  empty.querySelector('p').innerHTML = favorites.length && !filtered.length ? '换个酒名、原料或分类试试' : '喝到喜欢的酒，点一下收藏<br />它就会一直在这里。';
}

document.querySelector('#startTaste').addEventListener('click', () => { quizIndex=0; renderQuiz(); showScreen('quizScreen'); });
document.querySelector('#openScan').addEventListener('click', () => { showToast('相机识别将在下一版接入'); });
document.querySelector('#openExplore').addEventListener('click', () => showScreen('exploreScreen'));
document.querySelector('#homeExploreMore').addEventListener('click', () => showScreen('exploreScreen'));
document.querySelector('#openMessages')?.addEventListener('click', () => showScreen('messageScreen'));
document.querySelector('#inspirationGrid')?.addEventListener('click', event => {
  const card = event.target.closest('[data-home-drink]');
  if (card) selectExploreDrink(card.dataset.homeDrink, '来自今晚热门酒单。便利店就能配齐，先看看是不是你的菜。');
});
document.querySelector('#viewRecipe').addEventListener('click', () => {
  renderRecipeScreen(currentDrink());
});
document.querySelector('#tryAgain').addEventListener('click', () => { quizIndex=0; renderQuiz(); showScreen('quizScreen'); });
document.querySelector('#buyButton').addEventListener('click', () => renderArchive(currentDrink()));
document.querySelector('#addToNightPlan')?.addEventListener('click', () => addToTonightPlan(currentDrink()));
document.querySelector('#continuePickDrink')?.addEventListener('click', () => showScreen('exploreScreen'));
document.querySelector('#clearNightPlan')?.addEventListener('click', clearTonightPlan);
document.querySelector('#shareResult').addEventListener('click', () => showScreen('shareScreen'));
document.querySelector('#openRanking').addEventListener('click', () => showScreen('rankingScreen'));
document.querySelector('#exploreRanking').addEventListener('click', () => showScreen('rankingScreen'));
document.querySelector('#openShake').addEventListener('click', () => showScreen('shakeScreen'));
document.querySelector('#savePoster').addEventListener('click', () => showToast('高清酒单图已准备好'));
document.querySelector('#favoriteResult').addEventListener('click', () => toggleFavorite());
document.querySelector('#favoriteRecipe').addEventListener('click', () => toggleFavorite(currentDrink()));
document.querySelector('#favoriteCatalogRecipe').addEventListener('click', () => toggleFavorite(currentDrink()));
document.querySelector('#shareArchive')?.addEventListener('click', () => showToast('今夜档案分享图已生成'));
document.querySelector('#saveArchiveImage')?.addEventListener('click', () => showToast('今夜档案图片已保存到相册'));
document.querySelector('#collectArchive')?.addEventListener('click', () => { toggleFavorite(currentDrink()); showToast('已收藏这份今夜档案'); });
document.querySelectorAll('[data-serving-step]').forEach(button => button.addEventListener('click', () => {
  servingCount = Math.min(12, Math.max(1, servingCount + Number(button.dataset.servingStep)));
  if (document.querySelector('#recipeScreen').classList.contains('active')) renderRecipeScreen(currentDrink());
  else updateRecipeQuantities();
  showToast(`已改为 ${servingCount} 人份`);
}));

let randomIndex = -1;
function randomDrinkPool(){
  return recipeCatalog.filter(drink => drink.name && drink.ingredients?.length);
}

function pickRandomDrink(){
  const pool = randomDrinkPool();
  if (!pool.length) return drinkCatalog['椰云夜航'];
  let nextIndex = Math.floor(Math.random() * pool.length);
  if (pool.length > 1 && nextIndex === randomIndex) nextIndex = (nextIndex + 1) % pool.length;
  randomIndex = nextIndex;
  return pool[randomIndex];
}

document.querySelector('#shakeButton').addEventListener('click', () => {
  const button = document.querySelector('#shakeButton');
  button.classList.remove('shaking'); void button.offsetWidth; button.classList.add('shaking');
  const drink = pickRandomDrink();
  const result = document.querySelector('#shakeResult');
  result.querySelector('h2').textContent = drink.name;
  result.querySelector('p').textContent = drink.ingredients.slice(0,3).join(' × ');
  result.classList.add('revealed');
});
document.querySelector('#acceptRandom').addEventListener('click', () => {
  const drink = randomDrinkPool()[randomIndex] || drinkCatalog['椰云夜航'];
  selectExploreDrink(drink.name, `${drink.ingredients.slice(0,3).join(' × ')}。今晚不纠结，就喝这杯。`);
});

document.querySelectorAll('[data-party-step]').forEach(button => button.addEventListener('click', () => {
  partySize = Math.min(8, Math.max(2, partySize + Number(button.dataset.partyStep)));
  renderPartyMode();
}));
document.querySelector('#copyInvite').addEventListener('click', () => showToast('酒局邀请链接已复制'));
document.querySelector('#partyMembers')?.addEventListener('click', event => {
  const button = event.target.closest('[data-party-member]');
  if (!button) return;
  const member = partyMembers[Number(button.dataset.partyMember)];
  if (!member) return;
  const currentIndex = partyTasteCycle.indexOf(member.taste);
  member.ready = true;
  member.taste = partyTasteCycle[(Math.max(0, currentIndex) + 1) % partyTasteCycle.length];
  renderPartyMode();
  showToast(`${member.name} 已选择 ${member.taste}`);
});
document.querySelector('#partyTasteChips')?.addEventListener('click', event => {
  const button = event.target.closest('[data-party-tag]');
  if (!button) return;
  if (partySelectedTags.has(button.dataset.partyTag)) partySelectedTags.delete(button.dataset.partyTag);
  else partySelectedTags.add(button.dataset.partyTag);
  if (!partySelectedTags.size) partySelectedTags.add('清爽');
  renderPartyMode();
});
document.querySelector('#partyGenerate').addEventListener('click', renderPartyResult);
document.querySelectorAll('.combo-vote').forEach(button => button.addEventListener('click', () => {
  if (button.classList.contains('voted')) return;
  const votes = Number(button.dataset.votes) + 1;
  button.dataset.votes = votes;
  button.querySelector('em').textContent = votes.toLocaleString('zh-CN');
  button.classList.add('voted');
  button.childNodes[0].textContent = '已投票 ';
  showToast('已记录你的品牌组合');
}));
document.querySelector('#comboList').addEventListener('click', event => {
  const button = event.target.closest('.combo-vote');
  if (!button || button.classList.contains('voted')) return;
  const votes = Number(button.dataset.votes) + 1;
  button.dataset.votes = votes;
  button.querySelector('em').textContent = votes.toLocaleString('zh-CN');
  button.classList.add('voted');
  button.childNodes[0].textContent = '已投票 ';
  showToast('已记录你的品牌组合');
});
document.querySelectorAll('[data-taste]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-taste]').forEach(item => item.classList.remove('selected'));
  button.classList.add('selected');
  showToast(button.dataset.taste === 'good' ? '收到！这杯进入好评榜' : '收到，下次推荐会避开这类口感');
}));
document.querySelector('#commentForm').addEventListener('submit', event => {
  event.preventDefault();
  const input = document.querySelector('#commentInput');
  const text = input.value.trim();
  if (!text) return;
  const drink = currentDrink();
  commentsForDrink(drink).unshift({
    id:`${drink.name}-${Date.now()}`,
    author:'我',
    text,
    likes:0,
    createdAt:new Date().toISOString()
  });
  input.value = '';
  persistComments();
  renderComments(drink);
  showToast('评论已发布');
});
document.querySelector('#commentList').addEventListener('click', event => {
  const button = event.target.closest('[data-comment-like]');
  if (!button || likedComments.has(button.dataset.commentLike)) return;
  const drink = currentDrink();
  const comment = commentsForDrink(drink).find(item => item.id === button.dataset.commentLike);
  if (!comment) return;
  comment.likes += 1;
  likedComments.add(comment.id);
  persistComments();
  persistLikedComments();
  renderComments(drink);
  showToast('已点赞这条建议');
});
document.querySelectorAll('[data-measure]').forEach(button => button.addEventListener('click', () => {
  const mode = button.dataset.measure;
  document.querySelectorAll('[data-measure]').forEach(item => item.classList.toggle('active', item === button));
  document.querySelectorAll('[data-panel]').forEach(panel => panel.classList.toggle('active', panel.dataset.panel === mode));
}));
document.querySelectorAll('[data-explore-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-explore-filter]').forEach(item => item.classList.toggle('active', item === button));
  renderExploreFeed();
  updateExploreFavorites();
}));
document.querySelector('#exploreSearch')?.addEventListener('input', event => {
  exploreQuery = event.target.value;
  renderExploreFeed();
  updateExploreFavorites();
});
document.querySelector('#clearExploreSearch')?.addEventListener('click', () => {
  exploreQuery = '';
  document.querySelector('#exploreSearch').value = '';
  renderExploreFeed();
  updateExploreFavorites();
});
document.querySelector('#exploreFeed').addEventListener('click', event => {
  const favorite = event.target.closest('[data-explore-favorite]');
  if (favorite) { toggleFavorite(drinkCatalog[favorite.dataset.exploreFavorite]); return; }
  const open = event.target.closest('[data-explore-open]');
  if (open) selectExploreDrink(open.dataset.exploreOpen);
});
document.querySelector('#favoriteSearch').addEventListener('input', renderFavorites);
document.querySelector('#clearSearch').addEventListener('click', () => {
  document.querySelector('#favoriteSearch').value = '';
  renderFavorites();
});
document.querySelectorAll('[data-favorite-filter]').forEach(button => button.addEventListener('click', () => {
  favoriteFilter = button.dataset.favoriteFilter;
  document.querySelectorAll('[data-favorite-filter]').forEach(item => item.classList.toggle('active', item === button));
  renderFavorites();
}));
document.querySelector('#favoriteList').addEventListener('click', event => {
  const remove = event.target.closest('[data-remove-favorite]');
  if (remove) {
    const item = favorites.find(drink => drink.name === remove.dataset.removeFavorite);
    if (item) toggleFavorite(item);
    return;
  }
  const open = event.target.closest('[data-open-favorite]');
  if (open) {
    const drink = drinkCatalog[open.dataset.openFavorite];
    if (!drink) return;
    renderRecipeScreen(drink);
  }
});
document.querySelectorAll('[data-screen-link]').forEach(button => button.addEventListener('click', () => showScreen(button.dataset.screenLink)));
document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => { historyStack.pop(); showScreen(historyStack.at(-1) || 'homeScreen', false); }));
document.querySelectorAll('.nav-item').forEach(n => n.addEventListener('click', () => showScreen(n.dataset.screen)));
renderHomeInspiration();
renderPartyMode();
renderExploreFeed();
updateExploreFavorites();
renderFavorites();
updateRecipeQuantities(drinkCatalog['椰云夜航']);
function showToast(message){ toast.textContent=message; toast.classList.add('show'); setTimeout(()=>toast.classList.remove('show'),1800); }
