// Every symbol, keyword and function used in the course, explained in Chinese.
// SYMBOLS: id: [group, how it looks, meaning, example, result]. The example really runs and prints the result.
const GROUPS = { op: '运算和比较', br: '括号和标点', kw: '关键词', fn: '函数', me: '方法（写在点后面）', im: '要先 import 的工具' };
const SYMBOLS = {
  // ---------- operators ----------
  assign: ['op', '=', '把右边的结果存进左边的名字。不是数学里的「等于」。', 'total = 5\nprint(total)', '5'],
  swap: ['op', 'a, b = b, a', '一次存几个值，按顺序一一对应。右边先全部算好再存，所以可以直接交换。', 'a, b = 1, 2\na, b = b, a\nprint(a, b)', '2 1'],
  chainset: ['op', 'i = j = 0', '把同一个值同时存进几个名字。', 'i = j = 0\nprint(i, j)', '0 0'],
  plus: ['op', '+', '数字相加。两边是文字或列表时，意思是接在一起。', 'print(2 + 3, [1] + [2])', '5 [1, 2]'],
  minus: ['op', '-', '相减。', 'print(7 - 2)', '5'],
  neg: ['op', '-1', '负数。`return -1` 常用来表示「没找到」，这是大家的习惯，不是固定规则。', 'print(-1 + 3)', '2'],
  times: ['op', '*', '相乘。', 'print(4 * 3)', '12'],
  repeat: ['op', '[0] * n', '列表乘一个整数：把内容重复几遍。常用来先准备一排 0。', 'print([0] * 4)', '[0, 0, 0, 0]'],
  power: ['op', '**', '次方。`2 ** 3` 是 2 的 3 次方。', 'print(2 ** 3)', '8'],
  div: ['op', '/', '除法，结果总是带小数点。', 'print(7 / 2, 6 / 2)', '3.5 3.0'],
  floordiv: ['op', '//', '整除：只留整数部分。正整数 `// 10` 就是去掉最后一位。', 'print(472 // 10)', '47'],
  mod: ['op', '%', '取余数：除完剩下多少。正整数 `% 10` 就是最后一位。', 'print(472 % 10, 7 % 2)', '2 1'],
  pluseq: ['op', '+=', '加上右边的值，再存回去。`n += 1` 就是 `n = n + 1`。', 'n = 5\nn += 1\nprint(n)', '6'],
  minuseq: ['op', '-=', '减去右边的值，再存回去。', 'n = 5\nn -= 1\nprint(n)', '4'],
  timeseq: ['op', '*=', '乘以右边的值，再存回去。', 'n = 5\nn *= 2\nprint(n)', '10'],
  diveq: ['op', '/=', '除以右边的值，再存回去。结果带小数点。', 'n = 5\nn /= 2\nprint(n)', '2.5'],
  floordiveq: ['op', '//=', '整除以后，再存回去。', 'n = 472\nn //= 10\nprint(n)', '47'],
  eq: ['op', '==', '问：两边相等吗？答案是 True 或 False。注意是两个等号。', 'print(3 == 3, 3 == 4)', 'True False'],
  ne: ['op', '!=', '问：两边不相等吗？', 'print(3 != 4)', 'True'],
  lt: ['op', '<', '问：左边比右边小吗？', 'print(2 < 5, 5 < 5)', 'True False'],
  gt: ['op', '>', '问：左边比右边大吗？', 'print(5 > 2, 5 > 5)', 'True False'],
  le: ['op', '<=', '问：左边小于或等于右边吗？', 'print(5 <= 5)', 'True'],
  ge: ['op', '>=', '问：左边大于或等于右边吗？', 'print(5 >= 5)', 'True'],
  chain: ['op', '0 <= r < 3', '连着比较：r 至少是 0，并且小于 3。常用来检查位置有没有出界。', 'r = 2\nprint(0 <= r < 3)', 'True'],

  // ---------- brackets and punctuation ----------
  colon: ['br', ':', '写在行尾，表示「下面缩进的几行归我管」。缩进用 4 个空格，缩进结束，这一块就结束。', 'for n in [1, 2]:\n    print(n)\nprint("end")', '1\n2\nend'],
  text: ['br', '"tea"', '引号里的是文字（字符串）。不加引号的 tea 会被当成变量名。', 'print("tea")', 'tea'],
  ftext: ['br', 'f"{n}"', '引号前面有 f：花括号里的变量会换成它的值。', 'n = 5\nprint(f"total {n}")', 'total 5'],
  comment: ['br', '#', '注释：写给人看的说明，Python 会跳过这一行里 # 后面的内容。', 'print(1)  # print(2)', '1'],
  list: ['br', '[1, 2, 3]', '列表：按顺序放一排东西，用逗号隔开。', 'nums = [4, 1, 5]\nprint(nums)', '[4, 1, 5]'],
  emptylist: ['br', '[]', '空列表。常用来开头，之后再一个个加进去。', 'result = []\nprint(len(result))', '0'],
  index: ['br', 'nums[i]', '取出第 i 个位置上的东西。位置从 0 开始数，所以 `nums[0]` 是第一个。', 'nums = [4, 1, 5]\nprint(nums[0], nums[2])', '4 5'],
  last: ['br', 'nums[-1]', '负数从后面数：-1 是最后一个，-2 是倒数第二个。空列表会报错。', 'nums = [4, 1, 5]\nprint(nums[-1])', '5'],
  grid: ['br', 'grid[r][c]', '列表里还有列表：先取第 r 行，再取这一行的第 c 个。', 'grid = [[1, 2], [3, 4]]\nprint(grid[1][0])', '3'],
  slice: ['br', 'nums[a:b]', '切片：从位置 a 取到 b 之前，b 不算。a 不写就从头开始，b 不写就取到最后。', 'nums = [4, 1, 5, 9]\nprint(nums[1:3], nums[:2], nums[2:])', '[1, 5] [4, 1] [5, 9]'],
  copy: ['br', 'nums[:]', '两边都不写：复制整个列表。改复制品，原来的列表不变。', 'a = [1, 2]\nb = a[:]\nb.append(3)\nprint(a, b)', '[1, 2] [1, 2, 3]'],
  stepslice: ['br', 'nums[::-1]', '第三个数是每次走几步，-1 表示倒着走，所以得到反过来的一份。', 'nums = [1, 2, 3]\nprint(nums[::-1])', '[3, 2, 1]'],
  comp: ['br', '[… for x in …]', '一行写完的循环：对每个 x 算出前面的式子，把结果放在一起。后面加 `if` 就只留符合条件的。', 'print([n * 2 for n in [1, 5, 8] if n > 2])', '[10, 16]'],
  dict: ['br', '{key: value}', '字典：每个 key 对应一个 value，像查词典。`{}` 是空字典。', 'ages = {"Mei": 25}\nprint(ages)', "{'Mei': 25}"],
  dictkey: ['br', 'ages["Mei"]', '方括号里放 key，取出它的 value。等号左边这样写，就是存进去或改掉。没有这个 key 时，取会报错。', 'ages = {"Mei": 25}\nages["Leo"] = 31\nprint(ages["Leo"])', '31'],
  setlit: ['br', '{1, 2, 3}', '集合：花括号里没有冒号。重复的只留一个，查「在不在里面」很快。', 'print(len({1, 2, 2}))', '2'],
  tuple: ['br', '(a, b)', '元组：把几个值绑成一组。和列表很像，但做好以后不能改。', 'pair = (2, 3)\nprint(pair[0])', '2'],
  group: ['br', '( )', '先算括号里面的，和数学一样。', 'print((2 + 3) * 4)', '20'],
  kwarg: ['br', 'name=value', '写在函数括号里的 =：指名把值交给哪个参数。写在 def 那一行时，是没有给值时用的默认值。', 'def add(a, b=10):\n    return a + b\nprint(add(1), add(1, b=2))', '11 3'],
  attr: ['br', 'node.left', '点：取出这个对象里面的东西。', 'class Box:\n    def __init__(self):\n        self.size = 3\nb = Box()\nprint(b.size)', '3'],

  // ---------- keywords ----------
  for: ['kw', 'for … in …:', '把一排东西一个个拿出来，每拿一个，就做一遍下面缩进的几行。', 'for n in [4, 1]:\n    print(n)', '4\n1'],
  while: ['kw', 'while …:', '只要条件成立，就一直重复。里面必须有东西在变，不然停不下来。', 'n = 3\nwhile n > 1:\n    n -= 1\nprint(n)', '1'],
  if: ['kw', 'if …:', '条件成立，才做下面缩进的几行。', 'n = 5\nif n > 3:\n    print("big")', 'big'],
  elif: ['kw', 'elif …:', '「不然，如果……」：上面的 if 不成立时，再问这一个条件。', 'n = 0\nif n > 0:\n    print("plus")\nelif n == 0:\n    print("zero")', 'zero'],
  else: ['kw', 'else:', '上面的条件都不成立时，做这里。', 'n = 1\nif n > 3:\n    print("big")\nelse:\n    print("small")', 'small'],
  ternary: ['kw', 'a if … else b', '一行写完的选择：条件成立就用 a，不成立就用 b。', 'n = 5\nprint("big" if n > 3 else "small")', 'big'],
  in: ['kw', 'in', '问：在里面吗？字典问的是 key 在不在。', 'print(2 in [1, 2], "a" in "tea")', 'True True'],
  notin: ['kw', 'not in', '问：不在里面吗？', 'print(9 not in [1, 2])', 'True'],
  and: ['kw', 'and', '并且：两边都成立才算成立。左边不成立时，右边根本不会算。', 'print(3 > 1 and 3 > 5)', 'False'],
  or: ['kw', 'or', '或者：有一边成立就算成立。左边已经成立时，右边根本不会算。', 'print(3 > 1 or 3 > 5)', 'True'],
  not: ['kw', 'not', '反过来：True 变 False。空列表算「假」，所以 `not result` 就是问 result 是不是空的。', 'result = []\nprint(not result)', 'True'],
  is: ['kw', 'is None', '问：是不是「没有东西」。检查 None 时用 is，不用 ==。', 'x = None\nprint(x is None)', 'True'],
  def: ['kw', 'def name(…):', '自己做一个函数。括号里的名字是参数，等着别人交进来的值。写好以后要叫它的名字才会运行。', 'def double(n):\n    return n * 2\nprint(double(4))', '8'],
  return: ['kw', 'return', '把结果交回给叫它的人，函数马上结束。和 print 不同：print 只是显示在屏幕上。', 'def first(nums):\n    return nums[0]\nprint(first([7, 8]))', '7'],
  bool: ['kw', 'True / False', '成立和不成立。开头要大写，不加引号。', 'print(3 > 1, 3 > 5)', 'True False'],
  break: ['kw', 'break', '马上离开这个循环，后面的不再看。', 'for n in [1, 2, 3]:\n    if n == 2:\n        break\n    print(n)', '1'],
  continue: ['kw', 'continue', '跳过这一轮剩下的几行，直接看下一个。', 'for n in [1, 2, 3]:\n    if n == 2:\n        continue\n    print(n)', '1\n3'],
  pass: ['kw', 'pass', '什么都不做。只是占个位置，因为缩进的地方不能空着。', 'if 3 > 1:\n    pass\nprint("ok")', 'ok'],
  none: ['kw', 'None', '表示「没有东西」。函数没有 return 时，得到的就是 None。', 'x = None\nprint(x)', 'None'],
  underscore: ['kw', '_', '也是一个变量名。大家用它表示「这个值我不需要」，比如只想重复 k 次。', 'for _ in range(2):\n    print("hi")', 'hi\nhi'],
  lambda: ['kw', 'lambda m: …', '一行写完、没有名字的小函数。冒号前是参数，冒号后是要交回的结果。', 'second = lambda m: m[1]\nprint(second((5, 9)))', '9'],
  global: ['kw', 'global', '说明函数里要改的是外面的那个变量，不是新建一个。', 'calls = 0\ndef hit():\n    global calls\n    calls += 1\nhit()\nprint(calls)', '1'],
  class: ['kw', 'class Node:', '自己设计一种对象。class 是图纸，`Node(5)` 才是照图纸做出来的一个。', 'class Node:\n    def __init__(self, value):\n        self.value = value\nprint(Node(5).value)', '5'],
  init: ['kw', '__init__', '做新对象时自动运行，把开头的值放好。前后各有两条下划线。', 'class Node:\n    def __init__(self, value):\n        self.value = value\nprint(Node(5).value)', '5'],
  self: ['kw', 'self', '指「这个对象自己」。`self.value = 5` 就是把 5 存在自己身上。叫它时不用交 self。', 'class Node:\n    def __init__(self, value):\n        self.value = value\nprint(Node(8).value)', '8'],
  import: ['kw', 'import', '从 Python 自带的工具箱里拿工具。`from 工具箱 import 工具` 只拿一个。', 'import math\nprint(math.sqrt(9))', '3.0'],

  // ---------- functions ----------
  print: ['fn', 'print(…)', '把东西显示在屏幕上。几样东西用逗号隔开，显示时中间有空格。', 'print("total", 5)', 'total 5'],
  len: ['fn', 'len(…)', '数一数里面有几个。最后一个位置是 `len(nums) - 1`。', 'print(len([4, 1, 5]))', '3'],
  range: ['fn', 'range(n)', '给出 0 到 n - 1 的整数，不包括 n。', 'for i in range(3):\n    print(i)', '0\n1\n2'],
  range2: ['fn', 'range(a, b)', '从 a 开始，到 b 之前停，不包括 b。', 'for i in range(2, 5):\n    print(i)', '2\n3\n4'],
  range3: ['fn', 'range(a, b, step)', '第三个数是每次走几步。负数就是倒着走。', 'print(list(range(0, 10, 3)))\nprint(list(range(3, 0, -1)))', '[0, 3, 6, 9]\n[3, 2, 1]'],
  sum: ['fn', 'sum(…)', '全部加起来。', 'print(sum([4, 1, 5]))', '10'],
  max: ['fn', 'max(…)', '最大的那个。', 'print(max(3, 8), max([4, 1, 5]))', '8 5'],
  min: ['fn', 'min(…)', '最小的那个。', 'print(min(3, 8), min([4, 1, 5]))', '3 1'],
  sorted: ['fn', 'sorted(…)', '给出从小到大排好的新列表，原来的不变。文字会拆成一个个字母来排。', 'print(sorted([5, 2, 9]), sorted("tea"))', "[2, 5, 9] ['a', 'e', 't']"],
  enumerate: ['fn', 'enumerate(…)', '一边走一边数：每次同时给出位置和那个东西。', 'for i, w in enumerate(["tea", "milk"]):\n    print(i, w)', '0 tea\n1 milk'],
  zip: ['fn', 'zip(a, b)', '把两排东西配对，每次各拿一个。', 'for x, y in zip([1, 2], [5, 6]):\n    print(x, y)', '1 5\n2 6'],
  int: ['fn', 'int(…)', '变成整数。小数会直接去掉小数部分，不是四舍五入。', 'print(int("7") + 1, int(3.9))', '8 3'],
  float: ['fn', 'float(…)', '变成带小数点的数。`float("inf")` 是无限大。', 'print(float("2.5") + 1)', '3.5'],
  str: ['fn', 'str(…)', '变成文字。', 'print(len(str(472)))', '3'],
  listfn: ['fn', 'list(…)', '变成列表。', 'print(list("tea"))', "['t', 'e', 'a']"],
  dictfn: ['fn', 'dict(…)', '变成普通的字典。', 'print(dict([("tea", 2)]))', "{'tea': 2}"],
  set: ['fn', 'set(…)', '做一个集合，重复的只留一个。`set()` 是空集合，因为 `{}` 已经是空字典了。', 'seen = set([4, 8, 4])\nprint(len(seen))', '2'],
  abs: ['fn', 'abs(…)', '绝对值：去掉负号。', 'print(abs(-6))', '6'],
  round: ['fn', 'round(x, n)', '留 n 位小数，最后一位取最接近的。', 'print(round(3.14159, 2))', '3.14'],
  isinstance: ['fn', 'isinstance(x, list)', '问：x 是不是这一种东西？这里问的是「x 是列表吗」。', 'print(isinstance([1], list), isinstance(5, list))', 'True False'],
  all: ['fn', 'all(…)', '问：是不是全部都成立？', 'print(all([3 > 1, 5 > 1]))', 'True'],
  any: ['fn', 'any(…)', '问：有没有一个成立？', 'print(any([3 > 9, 5 > 1]))', 'True'],

  // ---------- methods ----------
  append: ['me', '.append(x)', '在列表最后加一个 x。直接改这个列表。', 'nums = [1, 2]\nnums.append(9)\nprint(nums)', '[1, 2, 9]'],
  pop: ['me', '.pop()', '拿走最后一个，并且把它交给你。空的时候会报错。', 'pile = ["red", "blue"]\nprint(pile.pop(), pile)', "blue ['red']"],
  dictpop: ['me', '.pop(key, None)', '从字典里删掉这个 key。第二个值是「没有这个 key 时给什么」，写了就不会报错。', 'd = {"tea": 5}\nd.pop("tea", None)\nd.pop("milk", None)\nprint(d)', '{}'],
  popleft: ['me', '.popleft()', '拿走最前面的一个，并且把它交给你。只有 deque 能用。', 'from collections import deque\nline = deque(["Mei", "Leo"])\nprint(line.popleft(), len(line))', 'Mei 1'],
  find: ['me', '.index(x)', '找出 x 第一次出现的位置。找不到会报错。', 'print([3, 9, 2].index(9))', '1'],
  get: ['me', '.get(key, 0)', '按 key 取 value，没有这个 key 时给后面的 0，不报错。后面不写就给 None。', 'count = {"tea": 2}\nprint(count.get("tea", 0), count.get("milk", 0))', '2 0'],
  items: ['me', '.items()', '字典里的每一对，每次同时给出 key 和 value。', 'for k, v in {"tea": 2, "milk": 1}.items():\n    print(k, v)', 'tea 2\nmilk 1'],
  values: ['me', '.values()', '字典里所有的 value，不要 key。', 'print(sum({"tea": 2, "milk": 1}.values()))', '3'],
  add: ['me', '.add(x)', '往集合里放一个 x。已经有了就不变。', 'seen = {1}\nseen.add(1)\nseen.add(2)\nprint(len(seen))', '2'],
  join: ['me', '"".join(…)', '把几段文字接成一段。前面引号里的东西放在每两段中间，空引号就是直接接上。', 'print("".join(["a", "e", "t"]), "-".join(["a", "b"]))', 'aet a-b'],
  split: ['me', '.split()', '按空格把一段文字切成列表。', 'print("set tea 5".split())', "['set', 'tea', '5']"],
  sort: ['me', '.sort()', '直接把这个列表排好，不会给出新列表。想留着原来的就用 sorted。', 'nums = [5, 2, 9]\nnums.sort()\nprint(nums)', '[2, 5, 9]'],
  mostcommon: ['me', '.most_common(n)', '出现最多的 n 个，每个带着次数。只有 Counter 能用。', 'from collections import Counter\nprint(Counter("noon").most_common(1))', "[('n', 2)]"],

  // ---------- tools to import ----------
  deque: ['im', 'deque(…)', '两头都能快速加和拿的一排东西，适合做队列。', 'from collections import deque\nline = deque([1, 2])\nline.append(3)\nprint(line.popleft())', '1'],
  counter: ['im', 'Counter(…)', '自动数每样东西有几个，结果像字典。', 'from collections import Counter\nprint(Counter("noon")["o"])', '2'],
  defaultdict: ['im', 'defaultdict(list)', '遇到新的 key 时，自动先放一个空列表的字典。', 'from collections import defaultdict\nboxes = defaultdict(list)\nboxes["t"].append("tea")\nprint(boxes["t"])', "['tea']"],
  bisect: ['im', 'bisect_left(nums, x)', '在排好序的列表里，用二分查找找出 x 应该放的位置。', 'from bisect import bisect_left\nprint(bisect_left([2, 5, 8], 5))', '1'],
  combinations: ['im', 'combinations(items, 2)', '从里面选 2 个，列出所有选法。', 'from itertools import combinations\nprint(len(list(combinations(["a", "b", "c"], 2))))', '3'],
  exp: ['im', 'math.exp(x)', 'e 的 x 次方，e 大约是 2.718。衰减和增长的公式里常见。', 'import math\nprint(round(math.exp(1), 3))', '2.718']
};

// SymbolReader.read(code) cuts code into pieces: [text, symbol id or '', kind]. kind 'name' and 'func' mark names chosen by the author.
const SymbolReader = (() => {
  const FN = { print: 'print', len: 'len', sum: 'sum', max: 'max', min: 'min', sorted: 'sorted', enumerate: 'enumerate', zip: 'zip', int: 'int', float: 'float', str: 'str', list: 'listfn', dict: 'dictfn', set: 'set', abs: 'abs', round: 'round', isinstance: 'isinstance', all: 'all', any: 'any', deque: 'deque', Counter: 'counter', defaultdict: 'defaultdict', bisect_left: 'bisect', combinations: 'combinations' };
  const ME = { append: 'append', popleft: 'popleft', index: 'find', get: 'get', items: 'items', values: 'values', add: 'add', join: 'join', split: 'split', sort: 'sort', most_common: 'mostcommon', exp: 'exp' };
  const KW = { while: 'while', elif: 'elif', and: 'and', or: 'or', def: 'def', return: 'return', True: 'bool', False: 'bool', None: 'none', lambda: 'lambda', global: 'global', class: 'class', from: 'import', import: 'import', _: 'underscore', break: 'break', continue: 'continue', pass: 'pass', self: 'self', __init__: 'init' };
  const OP = { '+': 'plus', '/': 'div', '//': 'floordiv', '%': 'mod', '**': 'power', '+=': 'pluseq', '-=': 'minuseq', '*=': 'timeseq', '/=': 'diveq', '//=': 'floordiveq', '==': 'eq', '!=': 'ne', '<': 'lt', '>': 'gt', '<=': 'le', '>=': 'ge' };
  const CMP = ['==', '!=', '<', '>', '<=', '>='], WORDS = new Set([...Object.keys(KW), 'for', 'in', 'if', 'else', 'not', 'is', 'break', 'continue', 'pass']); ['self', '_', 'True', 'False', 'None', '__init__'].forEach(w => WORDS.delete(w));
  const RE = /(\s+)|(#[^\n]*)|([fF]?(?:"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(\d+(?:\.\d+)?(?:e-?\d+)?|\.\d+)|([A-Za-z_]\w*)|(\*\*=?|\/\/=?|[-+*\/%<>=!]=|[^\s])/g;
  function read(code) {
    const all = [...code.matchAll(RE)].map(m => ({ s: m[0], k: m[1] ? 'ws' : m[2] ? 'com' : m[3] ? 'str' : m[4] ? 'num' : m[5] ? 'id' : 'op', id: '' })), T = all.filter(t => t.k !== 'ws' && t.k !== 'com');
    // brackets: partner, depth and the bracket around each piece
    const open = []; T.forEach((t, i) => { t.i = i; if (t.k === 'op' && ')]}'.includes(t.s)) { const o = open.pop(); if (o) { o.end = i; t.o = o; } } t.in = open[open.length - 1] || null; if (t.k === 'op' && '([{'.includes(t.s)) open.push(t); });
    let line = 0; all.forEach(t => { t.line = line; line += t.k === 'ws' ? t.s.split('\n').length - 1 : 0; });
    const inside = o => T.slice(o.i + 1, o.end).filter(t => t.in === o), has = (o, s) => inside(o).some(t => t.s === s && t.k !== 'str');
    const defs = new Set(T.filter((t, i) => i && ['def', 'class'].includes(T[i - 1].s)).map(t => t.s));
    // the logical line of a piece outside all brackets
    const row = t => T.filter(x => x.line === t.line && !x.in);
    T.forEach((t, i) => {
      const p = T[i - 1], n = T[i + 1], first = !p || p.line !== t.line && !t.in, operand = p && p.line <= t.line && !first && (p.k === 'num' || p.k === 'str' || p.k === 'id' && !WORDS.has(p.s) || p.k === 'op' && ')]}'.includes(p.s));
      if (t.k === 'str') { t.id = /^f/i.test(t.s) ? 'ftext' : 'text'; return; }
      if (t.k === 'id') {
        const dot = p && p.s === '.', call = n && n.s === '(';
        if (dot) { t.id = call ? (t.s === 'pop' ? (has(n, ',') ? 'dictpop' : 'pop') : ME[t.s] || '') : 'attr'; return; }
        if (t.s === 'for') { t.id = first ? 'for' : 'comp'; t.isfor = true; return; }
        if (t.s === 'in') { if (p && p.s === 'not') { t.id = p.id = 'notin'; return; } let f = null; for (let j = i - 1; j >= 0 && (t.in ? j > t.in.i : T[j].line === t.line); j--) if (T[j].in === t.in) { if (T[j].s === 'in') break; if (T[j].isfor) { f = T[j]; break; } } t.id = f ? f.id : 'in'; return; }
        if (t.s === 'if') { t.id = first ? 'if' : (t.in ? inside(t.in) : row(t)).some(x => x.i > i && x.s === 'else') ? 'ternary' : 'comp'; return; }
        if (t.s === 'else') { t.id = first ? 'else' : 'ternary'; return; }
        if (t.s === 'not') { t.id = 'not'; return; } if (t.s === 'is') { t.id = 'is'; return; }
        if (t.s === 'range' && call) { const c = inside(n).filter(x => x.s === ',').length; t.id = ['range', 'range2', 'range3'][c]; return; }
        if (p && ['def', 'class'].includes(p.s) && t.s !== '__init__') { t.kind = 'func'; return; }
        if (KW[t.s]) { t.id = KW[t.s]; return; } if (FN[t.s] && !defs.has(t.s) && (call || ['list', 'int', 'str', 'dict', 'set', 'float'].includes(t.s) && t.in || T.some(x => x.line === t.line && x.s === 'import'))) { t.id = FN[t.s]; return; }
        if (T.some(x => x.line === t.line && x.s === 'import')) { t.id = 'import'; return; }
        if (n && n.s === '=' && t.in && t.in.s === '(') { t.id = 'kwarg'; return; }
        t.kind = defs.has(t.s) || call ? 'func' : 'name'; return;
      }
      if (t.k !== 'op') return;
      if (t.o) { t.id = t.o.id; return; }
      if (t.s === '[') {
        if (t.end === undefined) return; const a = inside(t);
        if (operand) t.id = a.some(x => x.s === ':') ? (a.filter(x => x.s === ':').length > 1 ? 'stepslice' : a.length === 1 ? 'copy' : 'slice') : a[0] && a[0].s === '-' && a.length === 2 ? 'last' : a.length === 1 && a[0].k === 'str' ? 'dictkey' : p.s === ']' && p.o && ['index', 'grid'].includes(p.o.id) ? 'grid' : 'index';
        else t.id = !a.length ? 'emptylist' : has(t, 'for') ? 'comp' : 'list'; return;
      }
      if (t.s === '{') { if (t.end !== undefined) t.id = t.end === i + 1 || has(t, ':') ? 'dict' : 'setlit'; return; }
      if (t.s === '(') { if (t.end !== undefined && !operand) t.id = has(t, ',') ? 'tuple' : 'group'; return; }
      if (t.s === ':') { if (!t.in && (!n || n.line !== t.line)) t.id = 'colon'; else if (t.in && t.in.s === '[') t.id = t.in.id; else if (T.some(x => x.i < i && x.line === t.line && x.s === 'lambda' && x.in === t.in)) t.id = 'lambda'; else if (t.in && t.in.s === '{') t.id = 'dict'; return; }
      if (t.s === '=') { if (t.in) { t.id = 'kwarg'; return; } const r = row(t), eq = r.filter(x => x.s === '='), at = r.indexOf(t); t.id = eq.length > 1 ? 'chainset' : r.slice(0, at).some(x => x.s === ',') ? 'swap' : 'assign'; return; }
      if (t.s === '-') { t.id = operand ? 'minus' : 'neg'; return; }
      if (t.s === '*') { t.id = p && p.o && p.o.s === '[' && ['list', 'emptylist'].includes(p.o.id) ? 'repeat' : 'times'; return; }
      if (CMP.includes(t.s)) { t.id = OP[t.s]; for (let j = i - 1; j >= 0 && T[j].in !== undefined && T[j].line === t.line; j--) { if (T[j].in !== t.in) { if (t.in && j <= t.in.i) break; continue; } if (['and', 'or', 'not', ',', 'if', 'else', '=', 'while', 'return'].includes(T[j].s)) break; if (CMP.includes(T[j].s)) { t.id = T[j].id = 'chain'; break; } } return; }
      t.id = OP[t.s] || '';
    });
    all.forEach(t => { if (t.k === 'com') t.id = 'comment'; });
    return all.map(t => [t.s, t.id, t.kind || '']);
  }
  const ids = code => [...new Set(read(code).map(t => t[1]).filter(Boolean))];
  return { read, ids };
})();
if (typeof module !== 'undefined') module.exports = { SYMBOLS, GROUPS, SymbolReader };
