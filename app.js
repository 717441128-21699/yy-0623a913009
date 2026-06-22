const { createApp, ref, computed, reactive, onMounted, watch, nextTick } = Vue;

const App = {
  setup() {
    const currentPage = ref('today');
    const today = new Date().toISOString().split('T')[0];
    const user = reactive(MOCK_DATA.currentUser);

    const navItems = [
      { key: 'today', name: '今日待回访', icon: '📋', badge: 5 },
      { key: 'customers', name: '客户档案', icon: '👥', badge: 0 },
      { key: 'templates', name: '项目模板', icon: '📑', badge: 0 },
      { key: 'alerts', name: '异常预警', icon: '⚠️', badge: 2 },
      { key: 'reports', name: '质检报表', icon: '📊', badge: 0 }
    ];

    return {
      currentPage,
      navItems,
      user,
      today
    };
  },
  template: `
  <div class="flex h-screen bg-gray-50">
    <!-- 侧边栏 -->
    <aside class="w-60 bg-white border-r border-gray-100 flex flex-col">
      <div class="h-16 flex items-center px-5 border-b border-gray-100">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-lg font-bold mr-3">美</div>
        <div>
          <div class="font-bold text-gray-800 text-sm">医美回访工作台</div>
          <div class="text-xs text-gray-400">Post-OP Care Center</div>
        </div>
      </div>
      <nav class="flex-1 px-3 py-4 space-y-1">
        <div v-for="item in navItems" :key="item.key"
             @click="currentPage = item.key"
             class="nav-item" :class="{ active: currentPage === item.key }">
          <span class="mr-3 text-lg">{{ item.icon }}</span>
          <span class="flex-1">{{ item.name }}</span>
          <span v-if="item.badge > 0" class="text-xs bg-red-500 text-white rounded-full min-w-[20px] h-5 px-1.5 flex items-center justify-center">{{ item.badge }}</span>
        </div>
      </nav>
      <div class="p-4 border-t border-gray-100">
        <div class="flex items-center">
          <div class="w-9 h-9 rounded-full bg-gradient-to-br from-medical-400 to-medical-600 flex items-center justify-center text-white text-sm font-bold">{{ user.avatar }}</div>
          <div class="ml-3">
            <div class="text-sm font-medium text-gray-800">{{ user.name }}</div>
            <div class="text-xs text-gray-400">{{ user.role }}</div>
          </div>
        </div>
      </div>
    </aside>

    <!-- 主内容区 -->
    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- 顶部栏 -->
      <header class="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6">
        <div>
          <h1 class="text-lg font-bold text-gray-800">{{ navItems.find(n => n.key === currentPage)?.name }}</h1>
          <p class="text-xs text-gray-400">{{ user.store }} · {{ today }}</p>
        </div>
        <div class="flex items-center space-x-4">
          <div class="relative">
            <button class="w-9 h-9 rounded-lg hover:bg-gray-50 flex items-center justify-center text-gray-500">
              🔔
            </button>
            <span class="badge-notify">3</span>
          </div>
          <button class="w-9 h-9 rounded-lg hover:bg-gray-50 flex items-center justify-center text-gray-500">
            ⚙️
          </button>
        </div>
      </header>

      <!-- 内容区 -->
      <main class="flex-1 overflow-auto scrollbar-thin p-6">
        <transition name="page" mode="out-in">
          <today-page v-if="currentPage === 'today'" />
          <customers-page v-else-if="currentPage === 'customers'" />
          <templates-page v-else-if="currentPage === 'templates'" />
          <alerts-page v-else-if="currentPage === 'alerts'" />
          <reports-page v-else-if="currentPage === 'reports'" />
        </transition>
      </main>
    </div>
  </div>
  `
};

// ============== 今日待回访 ==============
const TodayPage = {
  setup() {
    const customers = reactive(JSON.parse(JSON.stringify(MOCK_DATA.customers)));
    const selectedCustomer = ref(null);
    const selectedSurgery = ref(null);
    const showCallModal = ref(false);
    const filter = ref('all');
    const searchText = ref('');
    const recording = reactive({
      channel: '',
      symptoms: [],
      notes: '',
      satisfaction: '',
      riskLevel: null,
      contactResult: 'success'
    });
    const showScript = ref(true);

    const todayList = computed(() => {
      const list = [];
      customers.forEach(c => {
        c.surgeries.forEach(s => {
          const pending = s.followUps.filter(f => f.status === 'pending' && f.date <= new Date().toISOString().split('T')[0]);
          pending.forEach(f => {
            list.push({
              customer: c,
              surgery: s,
              followUp: f,
              isMissed: f.date < new Date().toISOString().split('T')[0]
            });
          });
        });
      });
      return list.sort((a, b) => {
        if (a.isMissed && !b.isMissed) return -1;
        if (!a.isMissed && b.isMissed) return 1;
        return a.followUp.date.localeCompare(b.followUp.date);
      });
    });

    const filteredList = computed(() => {
      let list = todayList.value;
      if (filter.value === 'missed') list = list.filter(i => i.isMissed);
      if (filter.value === 'normal') list = list.filter(i => !i.isMissed);
      if (filter.value === 'highRisk') list = list.filter(i => i.surgery.riskLevel === 'high');
      if (searchText.value) {
        const kw = searchText.value.toLowerCase();
        list = list.filter(i => i.customer.name.toLowerCase().includes(kw) || i.customer.phone.includes(kw));
      }
      return list;
    });

    const openCallModal = (item) => {
      selectedCustomer.value = item.customer;
      selectedSurgery.value = item.surgery;
      recording.channel = '';
      recording.symptoms = [];
      recording.notes = '';
      recording.satisfaction = '';
      recording.riskLevel = null;
      recording.contactResult = 'success';
      showScript.value = true;
      showCallModal.value = true;
    };

    const getScript = () => {
      const tpl = MOCK_DATA.projectTemplates.find(t => t.projectId === selectedSurgery.value?.projectId);
      if (tpl) {
        const script = tpl.scripts.find(s => {
          const pending = selectedSurgery.value.followUps.find(f => f.status === 'pending');
          return pending && s.day === pending.day;
        });
        return script?.text || '请按照标准话术进行回访';
      }
      return '请按照标准话术进行回访';
    };

    const toggleSymptom = (sym) => {
      const idx = recording.symptoms.indexOf(sym);
      if (idx >= 0) recording.symptoms.splice(idx, 1);
      else recording.symptoms.push(sym);
    };

    const submitRecording = () => {
      if (!recording.channel) { alert('请选择回访方式'); return; }
      if (recording.contactResult === 'success' && !recording.riskLevel) { alert('请选择风险等级'); return; }

      const fu = selectedSurgery.value.followUps.find(f => f.status === 'pending');
      if (fu) {
        fu.status = recording.contactResult === 'success' ? 'done' : 'missed';
        fu.channel = recording.channel;
        fu.symptoms = [...recording.symptoms];
        fu.notes = recording.notes;
        fu.satisfaction = recording.satisfaction;
        if (recording.contactResult !== 'success') {
          const d = new Date(fu.date);
          d.setDate(d.getDate() + 1);
          fu.date = d.toISOString().split('T')[0];
          fu.status = 'pending';
        }
      }
      if (recording.riskLevel) selectedSurgery.value.riskLevel = recording.riskLevel;
      showCallModal.value = false;
    };

    const transferTo = (role) => {
      alert(`已转交给${role}处理`);
    };

    return {
      customers, selectedCustomer, selectedSurgery,
      showCallModal, filter, searchText, recording,
      showScript, todayList, filteredList,
      openCallModal, getScript, toggleSymptom,
      submitRecording, transferTo,
      symptoms: MOCK_DATA.symptoms
    };
  },
  template: `
  <div class="space-y-5">
    <!-- 统计卡片 -->
    <div class="grid grid-cols-4 gap-4">
      <div class="bg-white rounded-xl p-5 border border-gray-100 card-hover">
        <div class="text-xs text-gray-400 mb-1">今日待回访</div>
        <div class="text-3xl font-bold text-gray-800">{{ todayList.length }}</div>
        <div class="text-xs text-gray-400 mt-1">
          <span class="text-red-500 font-medium">{{ todayList.filter(i => i.isMissed).length }} 条需优先处理</span>
        </div>
      </div>
      <div class="bg-white rounded-xl p-5 border border-gray-100 card-hover">
        <div class="text-xs text-gray-400 mb-1">已完成</div>
        <div class="text-3xl font-bold text-green-500">{{ 8 }}</div>
        <div class="text-xs text-gray-400 mt-1">今日已回访客户</div>
      </div>
      <div class="bg-white rounded-xl p-5 border border-gray-100 card-hover">
        <div class="text-xs text-gray-400 mb-1">异常客户</div>
        <div class="text-3xl font-bold text-orange-500">{{ todayList.filter(i => i.surgery.riskLevel === 'high' || i.surgery.riskLevel === 'medium').length }}</div>
        <div class="text-xs text-gray-400 mt-1">需重点关注</div>
      </div>
      <div class="bg-white rounded-xl p-5 border border-gray-100 card-hover">
        <div class="text-xs text-gray-400 mb-1">今日失访率</div>
        <div class="text-3xl font-bold text-medical-600">12.5%</div>
        <div class="text-xs text-gray-400 mt-1">较昨日下降 2.1%</div>
      </div>
    </div>

    <!-- 筛选栏 -->
    <div class="bg-white rounded-xl p-4 border border-gray-100 flex items-center justify-between">
      <div class="flex items-center space-x-2">
        <button @click="filter = 'all'"
                :class="filter === 'all' ? 'bg-primary-500 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'"
                class="px-4 py-2 rounded-lg text-sm font-medium transition">全部</button>
        <button @click="filter = 'missed'"
                :class="filter === 'missed' ? 'bg-red-500 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'"
                class="px-4 py-2 rounded-lg text-sm font-medium transition">已顺延标红 ({{ todayList.filter(i => i.isMissed).length }})</button>
        <button @click="filter = 'normal'"
                :class="filter === 'normal' ? 'bg-green-500 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'"
                class="px-4 py-2 rounded-lg text-sm font-medium transition">今日待办</button>
        <button @click="filter = 'highRisk'"
                :class="filter === 'highRisk' ? 'bg-orange-500 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'"
                class="px-4 py-2 rounded-lg text-sm font-medium transition">高风险</button>
      </div>
      <div class="w-64">
        <input v-model="searchText" placeholder="搜索客户姓名/手机号..."
               class="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary-400" />
      </div>
    </div>

    <!-- 客户卡片列表 -->
    <div class="grid grid-cols-2 gap-4">
      <div v-for="(item, idx) in filteredList" :key="idx"
           class="bg-white rounded-xl border overflow-hidden card-hover cursor-pointer"
           :class="item.isMissed ? 'border-red-300 bg-red-50/30' : 'border-gray-100'"
           @click="openCallModal(item)">
        <div class="p-5">
          <div class="flex items-start justify-between">
            <div class="flex items-center">
              <div class="w-12 h-12 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white font-bold text-lg">
                {{ item.customer.avatar }}
              </div>
              <div class="ml-3">
                <div class="flex items-center">
                  <span class="font-bold text-gray-800">{{ item.customer.name }}</span>
                  <span v-if="item.isMissed" class="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">已顺延</span>
                  <span v-if="item.surgery.riskLevel === 'high'" class="ml-2 text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-medium pulse-dot">高风险</span>
                  <span v-if="item.surgery.riskLevel === 'medium'" class="ml-2 text-xs bg-yellow-100 text-yellow-600 px-2 py-0.5 rounded-full font-medium">中风险</span>
                </div>
                <div class="text-sm text-gray-400 mt-0.5">{{ item.customer.phone }} · {{ item.customer.age }}岁</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-sm font-medium text-gray-700">{{ item.surgery.projectName }}</div>
              <div class="text-xs text-gray-400">术后第{{ item.followUp.day }}天</div>
            </div>
          </div>

          <div class="mt-4 pt-4 border-t border-gray-100">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-2">
                <span class="text-xs text-gray-400">回访日期：</span>
                <span class="text-sm font-medium" :class="item.isMissed ? 'text-red-500' : 'text-gray-700'">{{ item.followUp.date }}</span>
              </div>
              <div class="text-xs text-gray-400">主治医生：{{ item.surgery.doctorName }}</div>
            </div>
            <!-- 回访进度时间轴 -->
            <div class="mt-3 flex items-center">
              <template v-for="(fu, fi) in item.surgery.followUps" :key="fi">
                <div class="flex flex-col items-center">
                  <div class="timeline-dot" :class="fu.status === 'done' ? 'done' : fu.status === 'missed' ? 'missed' : fu.day === item.followUp.day ? 'active' : ''"></div>
                  <div class="text-xs mt-1" :class="fu.status === 'done' ? 'text-green-500' : fu.day === item.followUp.day ? 'text-primary-500 font-medium' : 'text-gray-400'">{{ fu.day }}天</div>
                </div>
                <div v-if="fi < item.surgery.followUps.length - 1" class="flex-1 h-0.5 mx-1"
                     :class="item.surgery.followUps.slice(0, fi + 1).every(f => f.status === 'done') ? 'bg-green-400' : 'bg-gray-200'"></div>
              </template>
            </div>
          </div>
        </div>
        <div class="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          <div class="text-xs text-gray-500">
            <span v-for="tag in item.customer.tags" :key="tag" class="mr-2">#{{ tag }}</span>
          </div>
          <button class="text-sm text-primary-500 font-medium hover:text-primary-600">立即回访 →</button>
        </div>
      </div>
    </div>

    <!-- 回访弹窗 -->
    <transition name="fade">
      <div v-if="showCallModal" class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6" @click.self="showCallModal = false">
        <div class="bg-white rounded-2xl w-[900px] max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
          <!-- 弹窗头部 -->
          <div class="p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-primary-50 to-white">
            <div class="flex items-center">
              <div class="w-12 h-12 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white font-bold text-lg">
                {{ selectedCustomer?.avatar }}
              </div>
              <div class="ml-4">
                <div class="flex items-center">
                  <span class="text-lg font-bold text-gray-800">{{ selectedCustomer?.name }}</span>
                  <span class="ml-3 text-sm text-gray-500">{{ selectedCustomer?.phone }}</span>
                </div>
                <div class="text-sm text-gray-500 mt-1">{{ selectedSurgery?.projectName }} · 主治医生：{{ selectedSurgery?.doctorName }} · 手术日期：{{ selectedSurgery?.surgeryDate }}</div>
              </div>
            </div>
            <button @click="showCallModal = false" class="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400">✕</button>
          </div>

          <div class="flex-1 overflow-auto scrollbar-thin">
            <div class="flex h-full">
              <!-- 左侧：话术引导 -->
              <div class="w-2/5 border-r border-gray-100 p-5 bg-gray-50/50">
                <div class="flex items-center justify-between mb-4">
                  <h3 class="font-bold text-gray-800">📝 标准话术</h3>
                  <button @click="showScript = !showScript" class="text-xs text-primary-500">
                    {{ showScript ? '收起' : '展开' }}
                  </button>
                </div>
                <transition name="fade">
                  <div v-if="showScript" class="space-y-4">
                    <div class="bg-white p-4 rounded-xl border border-gray-100">
                      <p class="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{{ getScript() }}</p>
                    </div>
                    <div class="bg-medical-50 p-4 rounded-xl border border-medical-100">
                      <h4 class="text-sm font-bold text-medical-700 mb-2">🏥 医生交代事项</h4>
                      <ul class="space-y-1">
                        <li v-for="(o, oi) in selectedSurgery?.doctorOrders" :key="oi" class="text-sm text-medical-600 flex items-start">
                          <span class="mr-2 mt-0.5">•</span>{{ o }}
                        </li>
                      </ul>
                    </div>
                  </div>
                </transition>
              </div>

              <!-- 右侧：回访录入 -->
              <div class="w-3/5 p-5 space-y-5">
                <!-- 联系方式 -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">回访方式 <span class="text-red-500">*</span></label>
                  <div class="flex space-x-3 radio-custom">
                    <div class="radio-custom"><input type="radio" v-model="recording.channel" value="phone" id="ch-phone"><label for="ch-phone">📞 电话回访</label></div>
                    <div class="radio-custom"><input type="radio" v-model="recording.channel" value="wechat" id="ch-wx"><label for="ch-wx">💬 微信回访</label></div>
                    <div class="radio-custom"><input type="radio" v-model="recording.channel" value="sms" id="ch-sms"><label for="ch-sms">✉️ 短信回访</label></div>
                  </div>
                </div>

                <!-- 联系结果 -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">联系结果</label>
                  <div class="flex space-x-3 radio-custom">
                    <div class="radio-custom"><input type="radio" v-model="recording.contactResult" value="success" id="cr-s"><label for="cr-s">✅ 已联系上</label></div>
                    <div class="radio-custom"><input type="radio" v-model="recording.contactResult" value="missed" id="cr-m"><label for="cr-m">⏭️ 未接通，明日顺延</label></div>
                    <div class="radio-custom"><input type="radio" v-model="recording.contactResult" value="refuse" id="cr-r"><label for="cr-r">🚫 客户拒访</label></div>
                  </div>
                </div>

                <template v-if="recording.contactResult === 'success'">
                  <!-- 症状勾选 -->
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">客户症状（多选）</label>
                    <div class="grid grid-cols-5 gap-2 checkbox-custom">
                      <div v-for="sym in symptoms" :key="sym.id" class="checkbox-custom">
                        <input type="checkbox" :id="'sym-' + sym.id" :value="sym.name" v-model="recording.symptoms">
                        <label :for="'sym-' + sym.id">
                          <span v-if="sym.level === 'high'" class="text-red-400 mr-1">●</span>
                          <span v-else-if="sym.level === 'medium'" class="text-yellow-400 mr-1">●</span>
                          <span v-else class="text-green-400 mr-1">●</span>
                          {{ sym.name }}
                        </label>
                      </div>
                    </div>
                    <p class="text-xs text-gray-400 mt-2">
                      <span class="text-red-500">●</span> 高风险需转交医生处理
                      <span class="text-yellow-500 ml-3">●</span> 中风险需关注
                      <span class="text-green-500 ml-3">●</span> 低风险常规处理
                    </p>
                  </div>

                  <!-- 风险等级 -->
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">风险等级评估 <span class="text-red-500">*</span></label>
                    <div class="flex space-x-3">
                      <div class="radio-custom risk-low"><input type="radio" v-model="recording.riskLevel" value="low" id="rl-l"><label for="rl-l">🟢 低风险</label></div>
                      <div class="radio-custom risk-medium"><input type="radio" v-model="recording.riskLevel" value="medium" id="rl-m"><label for="rl-m">🟡 中风险</label></div>
                      <div class="radio-custom risk-high"><input type="radio" v-model="recording.riskLevel" value="high" id="rl-h"><label for="rl-h">🔴 高风险</label></div>
                    </div>
                  </div>

                  <!-- 满意度 -->
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">客户满意度</label>
                    <div class="flex space-x-3 radio-custom">
                      <div class="radio-custom"><input type="radio" v-model="recording.satisfaction" value="非常满意" id="sat1"><label for="sat1">😊 非常满意</label></div>
                      <div class="radio-custom"><input type="radio" v-model="recording.satisfaction" value="满意" id="sat2"><label for="sat2">🙂 满意</label></div>
                      <div class="radio-custom"><input type="radio" v-model="recording.satisfaction" value="一般" id="sat3"><label for="sat3">😐 一般</label></div>
                      <div class="radio-custom"><input type="radio" v-model="recording.satisfaction" value="不满意" id="sat4"><label for="sat4">😞 不满意</label></div>
                    </div>
                  </div>

                  <!-- 回访记录 -->
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">回访记录</label>
                    <textarea v-model="recording.notes" rows="3" placeholder="请记录客户反馈情况、特殊需求等..."
                              class="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 resize-none"></textarea>
                  </div>

                  <!-- 转交按钮 -->
                  <div v-if="recording.riskLevel === 'high' || recording.riskLevel === 'medium'"
                       class="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <div class="text-sm font-medium text-orange-700">⚠️ 建议转交专业人员处理</div>
                      <div class="text-xs text-orange-500 mt-0.5">根据症状评估，客户需要医护人员跟进</div>
                    </div>
                    <div class="flex space-x-2">
                      <button @click="transferTo('护士')" class="px-4 py-2 bg-white border border-orange-300 text-orange-600 rounded-lg text-sm font-medium hover:bg-orange-50">转交给护士</button>
                      <button @click="transferTo('医生')" class="px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600">转交给医生</button>
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </div>

          <!-- 底部按钮 -->
          <div class="p-5 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
            <div class="text-sm text-gray-500">
              下次回访时间：
              <span class="font-medium text-primary-600">
                {{ selectedSurgery ? (() => {
                  const next = selectedSurgery.followUps.find(f => f.status === 'pending');
                  if (!next) return '已完成全部回访';
                  const d = new Date(next.date);
                  if (recording.contactResult !== 'success') d.setDate(d.getDate() + 1);
                  return d.toISOString().split('T')[0] + ' (第' + next.day + '天)';
                })() : '' }}
              </span>
            </div>
            <div class="flex space-x-3">
              <button @click="showCallModal = false" class="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-100">取消</button>
              <button @click="submitRecording" class="px-6 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg text-sm font-medium hover:from-primary-600 hover:to-primary-700 shadow-lg shadow-primary-500/20">
                保存回访记录
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
  `
};

// ============== 客户档案 ==============
const CustomersPage = {
  setup() {
    const customers = reactive(MOCK_DATA.customers);
    const searchText = ref('');
    const storeFilter = ref('');
    const detailCustomer = ref(null);
    const detailSurgery = ref(null);
    const compareMode = ref(false);
    const selectedPhotos = ref([]);

    const filteredCustomers = computed(() => {
      let list = customers;
      if (storeFilter.value) list = list.filter(c => c.store === storeFilter.value);
      if (searchText.value) {
        const kw = searchText.value.toLowerCase();
        list = list.filter(c => c.name.toLowerCase().includes(kw) || c.phone.includes(kw));
      }
      return list;
    });

    const openDetail = (c) => {
      detailCustomer.value = c;
      detailSurgery.value = c.surgeries[0];
      compareMode.value = false;
      selectedPhotos.value = [];
    };

    const togglePhoto = (photo) => {
      const idx = selectedPhotos.value.indexOf(photo);
      if (idx >= 0) selectedPhotos.value.splice(idx, 1);
      else if (selectedPhotos.value.length < 2) selectedPhotos.value.push(photo);
    };

    return {
      customers, searchText, storeFilter,
      detailCustomer, detailSurgery, compareMode, selectedPhotos,
      filteredCustomers, openDetail, togglePhoto,
      stores: MOCK_DATA.stores
    };
  },
  template: `
  <div class="flex h-full gap-5 -mx-6">
    <!-- 列表 -->
    <div class="w-96 flex flex-col bg-white rounded-xl border border-gray-100 ml-6">
      <div class="p-4 border-b border-gray-100 space-y-3">
        <input v-model="searchText" placeholder="搜索客户..."
               class="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary-400" />
        <select v-model="storeFilter"
                class="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary-400 bg-white">
          <option value="">全部门店</option>
          <option v-for="s in stores" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>
      <div class="flex-1 overflow-auto scrollbar-thin">
        <div v-for="c in filteredCustomers" :key="c.id"
             @click="openDetail(c)"
             class="p-4 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition"
             :class="detailCustomer?.id === c.id ? 'bg-primary-50' : ''">
          <div class="flex items-center">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white font-bold">
              {{ c.avatar }}
            </div>
            <div class="ml-3 flex-1 min-w-0">
              <div class="flex items-center">
                <span class="font-medium text-gray-800 truncate">{{ c.name }}</span>
                <span v-if="c.tags.includes('VIP')" class="ml-2 text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">VIP</span>
              </div>
              <div class="text-xs text-gray-400 mt-0.5 truncate">{{ c.phone }} · {{ c.age }}岁</div>
              <div class="text-xs text-gray-400 mt-0.5 truncate">
                <span v-for="(s, si) in c.surgeries" :key="si">{{ s.projectName }}<span v-if="si < c.surgeries.length - 1">、</span></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 详情 -->
    <div class="flex-1 mr-6 overflow-auto scrollbar-thin">
      <div v-if="!detailCustomer" class="h-full flex items-center justify-center text-gray-400">
        <div class="text-center">
          <div class="text-6xl mb-4">👥</div>
          <div>请选择客户查看档案</div>
        </div>
      </div>
      <div v-else class="space-y-5">
        <!-- 客户信息 -->
        <div class="bg-white rounded-xl border border-gray-100 p-6">
          <div class="flex items-start justify-between">
            <div class="flex items-center">
              <div class="w-16 h-16 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white font-bold text-2xl">
                {{ detailCustomer.avatar }}
              </div>
              <div class="ml-5">
                <div class="flex items-center">
                  <h2 class="text-xl font-bold text-gray-800">{{ detailCustomer.name }}</h2>
                  <span v-for="tag in detailCustomer.tags" :key="tag" class="ml-2 tag"
                        :class="tag === 'VIP' ? 'bg-yellow-100 text-yellow-700' : tag === '投诉风险' ? 'bg-red-100 text-red-600' : tag === '重点关注' ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-600'">
                    {{ tag }}
                  </span>
                </div>
                <div class="mt-1 text-sm text-gray-500 space-x-4">
                  <span>📱 {{ detailCustomer.phone }}</span>
                  <span>🎂 {{ detailCustomer.age }}岁 · {{ detailCustomer.gender }}</span>
                  <span>🏥 {{ detailCustomer.store }}</span>
                </div>
                <div class="mt-1 text-sm text-gray-500">
                  <span>💁 咨询顾问：{{ detailCustomer.consultant }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 手术项目切换 -->
        <div class="bg-white rounded-xl border border-gray-100 p-5">
          <h3 class="font-bold text-gray-800 mb-3">📋 手术记录</h3>
          <div class="flex space-x-2 mb-4">
            <button v-for="s in detailCustomer.surgeries" :key="s.id"
                    @click="detailSurgery = s; compareMode = false; selectedPhotos = []"
                    :class="detailSurgery?.id === s.id ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
                    class="px-4 py-2 rounded-lg text-sm font-medium transition">
              {{ s.projectName }} ({{ s.surgeryDate }})
            </button>
          </div>

          <div v-if="detailSurgery" class="grid grid-cols-4 gap-4">
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-xs text-gray-400">手术项目</div>
              <div class="text-sm font-medium text-gray-800 mt-1">{{ detailSurgery.projectName }}</div>
            </div>
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-xs text-gray-400">主治医生</div>
              <div class="text-sm font-medium text-gray-800 mt-1">{{ detailSurgery.doctorName }}</div>
            </div>
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-xs text-gray-400">手术日期</div>
              <div class="text-sm font-medium text-gray-800 mt-1">{{ detailSurgery.surgeryDate }}</div>
            </div>
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-xs text-gray-400">风险等级</div>
              <div class="text-sm font-medium mt-1"
                   :class="detailSurgery.riskLevel === 'high' ? 'text-red-500' : detailSurgery.riskLevel === 'medium' ? 'text-yellow-500' : detailSurgery.riskLevel === 'low' ? 'text-green-500' : 'text-gray-500'">
                {{ detailSurgery.riskLevel === 'high' ? '🔴 高风险' : detailSurgery.riskLevel === 'medium' ? '🟡 中风险' : detailSurgery.riskLevel === 'low' ? '🟢 低风险' : '未评估' }}
              </div>
            </div>
          </div>

          <div class="mt-4 p-4 bg-medical-50 rounded-lg border border-medical-100">
            <h4 class="text-sm font-bold text-medical-700 mb-2">🏥 医生交代事项</h4>
            <ul class="grid grid-cols-2 gap-1">
              <li v-for="(o, oi) in detailSurgery.doctorOrders" :key="oi" class="text-sm text-medical-600">• {{ o }}</li>
            </ul>
          </div>
        </div>

        <!-- 照片对比 -->
        <div class="bg-white rounded-xl border border-gray-100 p-5">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-bold text-gray-800">📸 恢复照片
              <span v-if="compareMode && selectedPhotos.length === 2" class="text-xs text-primary-500 ml-2">对比模式已开启</span>
            </h3>
            <button v-if="detailSurgery.photos.length >= 2"
                    @click="compareMode = !compareMode; selectedPhotos = []"
                    :class="compareMode ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'"
                    class="px-4 py-1.5 rounded-lg text-sm font-medium transition">
              {{ compareMode ? '退出对比' : '对比模式' }}
            </button>
          </div>

          <div v-if="detailSurgery.photos.length === 0" class="py-12 text-center text-gray-400">
            <div class="text-4xl mb-2">🖼️</div>
            <div>暂无照片</div>
          </div>

          <div v-else class="space-y-4">
            <!-- 对比视图 -->
            <div v-if="compareMode && selectedPhotos.length === 2" class="grid grid-cols-2 gap-4">
              <div v-for="p in selectedPhotos" :key="p.date + p.type" class="text-center">
                <div class="text-sm font-medium text-gray-700 mb-2">{{ p.type }}（{{ p.date }}）</div>
                <div class="aspect-square rounded-xl overflow-hidden bg-gray-100">
                  <img :src="p.url" class="w-full h-full object-cover" />
                </div>
              </div>
            </div>

            <!-- 照片列表 -->
            <div v-else class="grid grid-cols-5 gap-3">
              <div v-for="p in detailSurgery.photos" :key="p.date + p.type"
                   @click="compareMode && togglePhoto(p)"
                   class="relative group"
                   :class="compareMode ? 'cursor-pointer' : ''">
                <div class="aspect-square rounded-xl overflow-hidden bg-gray-100 border-2 transition"
                     :class="selectedPhotos.includes(p) ? 'border-primary-500 ring-4 ring-primary-100' : 'border-transparent'">
                  <img :src="p.url" class="w-full h-full object-cover" />
                </div>
                <div class="mt-2 text-xs text-center text-gray-600">
                  <div class="font-medium">{{ p.type }}</div>
                  <div class="text-gray-400">{{ p.date }}</div>
                </div>
                <div v-if="compareMode" class="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/80 backdrop-blur text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                  {{ selectedPhotos.indexOf(p) + 1 || '+' }}
                </div>
              </div>
              <div class="photo-upload-area aspect-square flex flex-col items-center justify-center cursor-pointer text-gray-400 hover:text-primary-500">
                <div class="text-3xl mb-1">+</div>
                <div class="text-xs">上传照片</div>
              </div>
            </div>
            <p v-if="compareMode" class="text-xs text-gray-400">提示：点击选择 2 张照片进行对比</p>
          </div>
        </div>

        <!-- 回访历史 -->
        <div class="bg-white rounded-xl border border-gray-100 p-5">
          <h3 class="font-bold text-gray-800 mb-4">📞 回访历史</h3>
          <div class="space-y-0">
            <div v-for="(fu, fi) in detailSurgery.followUps" :key="fi" class="flex">
              <div class="flex flex-col items-center mr-4">
                <div class="timeline-dot" :class="fu.status === 'done' ? 'done' : fu.status === 'missed' ? 'missed' : 'active'"></div>
                <div v-if="fi < detailSurgery.followUps.length - 1" class="w-0.5 flex-1 my-1"
                     :class="fu.status === 'done' ? 'bg-green-300' : 'bg-gray-200'"></div>
              </div>
              <div class="pb-6 flex-1">
                <div class="flex items-center justify-between">
                  <div class="flex items-center">
                    <span class="font-medium text-gray-800">术后第{{ fu.day }}天回访</span>
                    <span v-if="fu.status === 'done'" class="ml-2 text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">已完成</span>
                    <span v-else-if="fu.status === 'missed'" class="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">已顺延</span>
                    <span v-else class="ml-2 text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">待回访</span>
                  </div>
                  <span class="text-sm text-gray-400">{{ fu.date }}</span>
                </div>
                <div v-if="fu.status === 'done' || fu.status === 'missed'" class="mt-2 text-sm space-y-1">
                  <div v-if="fu.channel" class="text-gray-600">
                    回访方式：<span class="font-medium">{{ fu.channel === 'phone' ? '📞 电话' : fu.channel === 'wechat' ? '💬 微信' : '✉️ 短信' }}</span>
                  </div>
                  <div v-if="fu.symptoms && fu.symptoms.length > 0" class="text-gray-600">
                    客户症状：<span v-for="(s, si) in fu.symptoms" :key="si" class="text-orange-500">{{ s }}<span v-if="si < fu.symptoms.length - 1">、</span></span>
                  </div>
                  <div v-if="fu.notes" class="text-gray-600">
                    回访记录：{{ fu.notes }}
                  </div>
                  <div v-if="fu.satisfaction" class="text-gray-600">
                    满意度：<span class="font-medium" :class="fu.satisfaction === '非常满意' ? 'text-green-500' : fu.satisfaction === '满意' ? 'text-blue-500' : fu.satisfaction === '一般' ? 'text-yellow-500' : 'text-red-500'">{{ fu.satisfaction }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  `
};

// ============== 项目模板 ==============
const TemplatesPage = {
  setup() {
    const templates = reactive(MOCK_DATA.projectTemplates);
    const projects = reactive(MOCK_DATA.projects);
    const selectedTpl = ref(templates[0]);
    const editingNode = ref(null);
    const showAddModal = ref(false);

    const selectTemplate = (tpl) => {
      selectedTpl.value = tpl;
      editingNode.value = null;
    };

    return { templates, projects, selectedTpl, editingNode, showAddModal, selectTemplate };
  },
  template: `
  <div class="flex h-full gap-5 -mx-6">
    <!-- 模板列表 -->
    <div class="w-72 flex flex-col bg-white rounded-xl border border-gray-100 ml-6">
      <div class="p-4 border-b border-gray-100 flex items-center justify-between">
        <h3 class="font-bold text-gray-800">SOP 项目模板</h3>
        <button @click="showAddModal = true" class="w-7 h-7 rounded-lg bg-primary-500 text-white flex items-center justify-center text-sm hover:bg-primary-600">+</button>
      </div>
      <div class="flex-1 overflow-auto scrollbar-thin p-2">
        <div v-for="tpl in templates" :key="tpl.id"
             @click="selectTemplate(tpl)"
             class="p-3 rounded-lg cursor-pointer transition mb-1"
             :class="selectedTpl?.id === tpl.id ? 'bg-primary-50 border border-primary-200' : 'hover:bg-gray-50'">
          <div class="flex items-center">
            <div class="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center text-lg">
              {{ projects.find(p => p.id === tpl.projectId)?.icon }}
            </div>
            <div class="ml-3">
              <div class="font-medium text-gray-800 text-sm">{{ tpl.projectName }}</div>
              <div class="text-xs text-gray-400">{{ tpl.nodes.length }} 个回访节点</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 模板详情 -->
    <div class="flex-1 mr-6 overflow-auto scrollbar-thin">
      <div v-if="selectedTpl" class="space-y-5">
        <!-- 模板信息 -->
        <div class="bg-white rounded-xl border border-gray-100 p-6">
          <div class="flex items-center justify-between">
            <div class="flex items-center">
              <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-2xl">
                {{ projects.find(p => p.id === selectedTpl.projectId)?.icon }}
              </div>
              <div class="ml-4">
                <h2 class="text-xl font-bold text-gray-800">{{ selectedTpl.projectName }} - SOP 模板</h2>
                <div class="text-sm text-gray-500 mt-1">{{ selectedTpl.nodes.length }} 个回访节点 · {{ selectedTpl.scripts.length }} 条话术模板</div>
              </div>
            </div>
            <button class="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50">✏️ 编辑模板</button>
          </div>
        </div>

        <!-- 回访节点 -->
        <div class="bg-white rounded-xl border border-gray-100 p-5">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-bold text-gray-800">📅 回访节点设置</h3>
            <button class="px-3 py-1.5 bg-primary-50 text-primary-600 rounded-lg text-sm font-medium hover:bg-primary-100">+ 添加节点</button>
          </div>
          <div class="space-y-3">
            <div v-for="node in selectedTpl.nodes" :key="node.day"
                 class="border border-gray-100 rounded-xl p-4 hover:border-primary-200 transition">
              <div class="flex items-center justify-between">
                <div class="flex items-center">
                  <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-medical-400 to-medical-600 flex items-center justify-center text-white font-bold">
                    D{{ node.day }}
                  </div>
                  <div class="ml-4">
                    <div class="font-medium text-gray-800">{{ node.title }}</div>
                    <div class="text-xs text-gray-400 mt-0.5">术后第 {{ node.day }} 天回访</div>
                  </div>
                </div>
                <div class="text-xs text-gray-400">
                  关注重点：{{ node.focus.join('、') }}
                </div>
              </div>
            </div>
            <div class="border-2 border-dashed border-gray-200 rounded-xl p-4 flex items-center justify-center text-gray-400 hover:border-primary-300 hover:text-primary-500 cursor-pointer transition">
              <span class="mr-2">+</span> 添加新的回访节点
            </div>
          </div>
        </div>

        <!-- 医生交代 -->
        <div class="bg-white rounded-xl border border-gray-100 p-5">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-bold text-gray-800">🏥 医生交代事项</h3>
            <button class="px-3 py-1.5 bg-primary-50 text-primary-600 rounded-lg text-sm font-medium hover:bg-primary-100">+ 添加事项</button>
          </div>
          <ul class="grid grid-cols-2 gap-2">
            <li v-for="(o, oi) in selectedTpl.doctorOrders" :key="oi"
                class="flex items-center p-3 bg-medical-50 rounded-lg text-sm text-medical-700">
              <span class="w-6 h-6 rounded-full bg-medical-200 text-medical-700 flex items-center justify-center text-xs font-bold mr-3">{{ oi + 1 }}</span>
              {{ o }}
            </li>
          </ul>
        </div>

        <!-- 话术模板 -->
        <div class="bg-white rounded-xl border border-gray-100 p-5">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-bold text-gray-800">💬 话术模板</h3>
            <button class="px-3 py-1.5 bg-primary-50 text-primary-600 rounded-lg text-sm font-medium hover:bg-primary-100">+ 添加话术</button>
          </div>
          <div class="space-y-3">
            <div v-for="script in selectedTpl.scripts" :key="script.day"
                 class="border border-gray-100 rounded-xl overflow-hidden">
              <div class="px-4 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <span class="text-sm font-medium text-gray-700">📌 第 {{ script.day }} 天回访话术</span>
                <button class="text-xs text-primary-500 hover:text-primary-600">编辑</button>
              </div>
              <div class="p-4">
                <p class="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{{ script.text }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  `
};

// ============== 异常预警 ==============
const AlertsPage = {
  setup() {
    const customers = reactive(MOCK_DATA.customers);
    const filterRisk = ref('all');
    const filterSymptom = ref('');

    const alertList = computed(() => {
      const list = [];
      customers.forEach(c => {
        c.surgeries.forEach(s => {
          if (s.riskLevel === 'high' || s.riskLevel === 'medium' || (s.alerts && s.alerts.length > 0)) {
            list.push({ customer: c, surgery: s });
          }
        });
      });
      return list;
    });

    const filteredList = computed(() => {
      let list = alertList.value;
      if (filterRisk.value !== 'all') {
        list = list.filter(i => i.surgery.riskLevel === filterRisk.value);
      }
      if (filterSymptom.value) {
        list = list.filter(i => {
          const latestSymptoms = i.surgery.followUps.filter(f => f.symptoms && f.symptoms.length > 0).pop()?.symptoms || [];
          return latestSymptoms.includes(filterSymptom.value);
        });
      }
      return list;
    });

    const stats = computed(() => ({
      total: alertList.value.length,
      high: alertList.value.filter(i => i.surgery.riskLevel === 'high').length,
      medium: alertList.value.filter(i => i.surgery.riskLevel === 'medium').length,
      complaints: alertList.value.filter(i => i.surgery.alerts?.some(a => a.type === 'complaint')).length
    }));

    const handleAlert = (item, action) => {
      alert(`已对 ${item.customer.name} 执行：${action}`);
    };

    return {
      customers, filterRisk, filterSymptom,
      alertList, filteredList, stats, handleAlert,
      symptoms: MOCK_DATA.symptoms
    };
  },
  template: `
  <div class="space-y-5">
    <!-- 统计卡片 -->
    <div class="grid grid-cols-4 gap-4">
      <div class="bg-white rounded-xl p-5 border border-gray-100 card-hover">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-xs text-gray-400 mb-1">异常客户总数</div>
            <div class="text-3xl font-bold text-gray-800">{{ stats.total }}</div>
          </div>
          <div class="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center text-2xl">⚠️</div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-5 border border-gray-100 card-hover">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-xs text-gray-400 mb-1">高风险</div>
            <div class="text-3xl font-bold text-red-500">{{ stats.high }}</div>
          </div>
          <div class="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center text-2xl">🔴</div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-5 border border-gray-100 card-hover">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-xs text-gray-400 mb-1">中风险</div>
            <div class="text-3xl font-bold text-yellow-500">{{ stats.medium }}</div>
          </div>
          <div class="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center text-2xl">🟡</div>
        </div>
      </div>
      <div class="bg-white rounded-xl p-5 border border-gray-100 card-hover">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-xs text-gray-400 mb-1">投诉苗头</div>
            <div class="text-3xl font-bold text-purple-500">{{ stats.complaints }}</div>
          </div>
          <div class="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-2xl">📢</div>
        </div>
      </div>
    </div>

    <!-- 筛选 -->
    <div class="bg-white rounded-xl p-4 border border-gray-100 flex items-center space-x-4">
      <span class="text-sm text-gray-500">筛选：</span>
      <div class="flex space-x-2">
        <button @click="filterRisk = 'all'"
                :class="filterRisk === 'all' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
                class="px-4 py-1.5 rounded-lg text-sm font-medium transition">全部</button>
        <button @click="filterRisk = 'high'"
                :class="filterRisk === 'high' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
                class="px-4 py-1.5 rounded-lg text-sm font-medium transition">高风险</button>
        <button @click="filterRisk = 'medium'"
                :class="filterRisk === 'medium' ? 'bg-yellow-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
                class="px-4 py-1.5 rounded-lg text-sm font-medium transition">中风险</button>
      </div>
      <div class="w-px h-5 bg-gray-200"></div>
      <select v-model="filterSymptom"
              class="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary-400 bg-white">
        <option value="">全部症状</option>
        <option v-for="s in symptoms" :key="s.id" :value="s.name">{{ s.name }}</option>
      </select>
      <div class="flex-1"></div>
      <span class="text-sm text-gray-400">共 {{ filteredList.length }} 条记录</span>
    </div>

    <!-- 预警列表 -->
    <div class="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <table class="w-full">
        <thead>
          <tr class="bg-gray-50 border-b border-gray-100">
            <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">客户信息</th>
            <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">手术项目</th>
            <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">风险等级</th>
            <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">预警内容</th>
            <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">最近回访</th>
            <th class="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
            <th class="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, idx) in filteredList" :key="idx" class="border-b border-gray-50 hover:bg-gray-50/50 transition">
            <td class="px-5 py-4">
              <div class="flex items-center">
                <div class="w-9 h-9 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white font-bold text-sm">
                  {{ item.customer.avatar }}
                </div>
                <div class="ml-3">
                  <div class="font-medium text-gray-800 text-sm">{{ item.customer.name }}</div>
                  <div class="text-xs text-gray-400">{{ item.customer.phone }}</div>
                </div>
              </div>
            </td>
            <td class="px-5 py-4">
              <div class="text-sm text-gray-700">{{ item.surgery.projectName }}</div>
              <div class="text-xs text-gray-400">{{ item.surgery.doctorName }} · {{ item.surgery.surgeryDate }}</div>
            </td>
            <td class="px-5 py-4">
              <span v-if="item.surgery.riskLevel === 'high'" class="tag bg-red-100 text-red-600 pulse-dot">🔴 高风险</span>
              <span v-else-if="item.surgery.riskLevel === 'medium'" class="tag bg-yellow-100 text-yellow-600">🟡 中风险</span>
              <span v-else class="tag bg-gray-100 text-gray-600">未评估</span>
            </td>
            <td class="px-5 py-4 max-w-xs">
              <div v-if="item.surgery.alerts && item.surgery.alerts.length > 0" class="space-y-1">
                <div v-for="(a, ai) in item.surgery.alerts.filter(x => x.status === 'open')" :key="ai"
                     class="text-xs p-2 rounded-lg"
                     :class="a.type === 'complaint' ? 'bg-purple-50 text-purple-700' : 'bg-orange-50 text-orange-700'">
                  {{ a.type === 'complaint' ? '📢' : '⚠️' }} {{ a.content }}
                  <span class="text-gray-400 ml-1">({{ a.date }})</span>
                </div>
              </div>
              <div v-else class="text-xs text-gray-400">症状异常</div>
            </td>
            <td class="px-5 py-4">
              <template v-for="fu in item.surgery.followUps.filter(f => f.status === 'done').slice(-1)" :key="fu.day">
                <div class="text-sm text-gray-700">{{ fu.date }} (第{{ fu.day }}天)</div>
                <div v-if="fu.symptoms && fu.symptoms.length > 0" class="text-xs text-orange-500 mt-0.5">
                  {{ fu.symptoms.join('、') }}
                </div>
              </template>
              <div v-if="item.surgery.followUps.filter(f => f.status === 'done').length === 0" class="text-sm text-gray-400">暂无</div>
            </td>
            <td class="px-5 py-4">
              <span class="tag bg-blue-100 text-blue-600">待处理</span>
            </td>
            <td class="px-5 py-4 text-right">
              <div class="flex justify-end space-x-2">
                <button @click="handleAlert(item, '查看详情')" class="px-3 py-1.5 text-xs text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">详情</button>
                <button @click="handleAlert(item, '转交给护士')" class="px-3 py-1.5 text-xs text-orange-600 border border-orange-200 rounded-lg hover:bg-orange-50">转交护士</button>
                <button @click="handleAlert(item, '转交给医生')" class="px-3 py-1.5 text-xs text-white bg-red-500 rounded-lg hover:bg-red-600">转交医生</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  `
};

// ============== 质检报表 ==============
const ReportsPage = {
  setup() {
    const reports = reactive(MOCK_DATA.qualityReports);
    const activeTab = ref('store');
    const trendChartRef = ref(null);
    const satisfactionChartRef = ref(null);
    const trendChart = ref(null);
    const satisfactionChart = ref(null);
    const selectedAudit = ref(null);

    onMounted(() => {
      nextTick(() => {
        if (trendChartRef.value) {
          const ctx = trendChartRef.value.getContext('2d');
          trendChart.value = new Chart(ctx, {
            type: 'line',
            data: {
              labels: reports.weeklyTrend.map(d => d.date),
              datasets: [
                { label: '完成回访', data: reports.weeklyTrend.map(d => d.completed), borderColor: '#fb3e6b', backgroundColor: 'rgba(251, 62, 107, 0.1)', fill: true, tension: 0.4 },
                { label: '失访', data: reports.weeklyTrend.map(d => d.missed), borderColor: '#94a3b8', backgroundColor: 'rgba(148, 163, 184, 0.1)', fill: true, tension: 0.4 }
              ]
            },
            options: { responsive: true, plugins: { legend: { position: 'bottom' } }, scales: { y: { beginAtZero: true } } }
          });
        }
        if (satisfactionChartRef.value) {
          const ctx2 = satisfactionChartRef.value.getContext('2d');
          satisfactionChart.value = new Chart(ctx2, {
            type: 'doughnut',
            data: { labels: Object.keys(reports.satisfactionDist), datasets: [{ data: Object.values(reports.satisfactionDist), backgroundColor: ['#10b981', '#0ea5e9', '#f59e0b', '#ef4444'] }] },
            options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
          });
        }
      });
    });

    const openAudit = (audit) => { selectedAudit.value = audit; };

    return { reports, activeTab, trendChartRef, satisfactionChartRef, selectedAudit, openAudit };
  },
  template: `
  <div class="space-y-5">
    <div class="grid grid-cols-6 gap-4">
      <div class="bg-white rounded-xl p-5 border border-gray-100 card-hover">
        <div class="text-xs text-gray-400 mb-1">总客户数</div>
        <div class="text-2xl font-bold text-gray-800">{{ reports.totalCustomers }}</div>
      </div>
      <div class="bg-white rounded-xl p-5 border border-gray-100 card-hover">
        <div class="text-xs text-gray-400 mb-1">已完成回访</div>
        <div class="text-2xl font-bold text-green-500">{{ reports.completedVisits }}</div>
      </div>
      <div class="bg-white rounded-xl p-5 border border-gray-100 card-hover">
        <div class="text-xs text-gray-400 mb-1">失访数</div>
        <div class="text-2xl font-bold text-red-500">{{ reports.missedVisits }}</div>
      </div>
      <div class="bg-white rounded-xl p-5 border border-gray-100 card-hover">
        <div class="text-xs text-gray-400 mb-1">失访率</div>
        <div class="text-2xl font-bold text-orange-500">{{ reports.missRate }}%</div>
      </div>
      <div class="bg-white rounded-xl p-5 border border-gray-100 card-hover">
        <div class="text-xs text-gray-400 mb-1">平均满意度</div>
        <div class="text-2xl font-bold text-medical-500">{{ reports.avgSatisfaction }}%</div>
      </div>
      <div class="bg-white rounded-xl p-5 border border-gray-100 card-hover">
        <div class="text-xs text-gray-400 mb-1">投诉苗头</div>
        <div class="text-2xl font-bold text-purple-500">{{ reports.complaintCount }}</div>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-5">
      <div class="col-span-2 bg-white rounded-xl border border-gray-100 p-5">
        <h3 class="font-bold text-gray-800 mb-4">📈 近7日回访趋势</h3>
        <canvas ref="trendChartRef" height="100"></canvas>
      </div>
      <div class="bg-white rounded-xl border border-gray-100 p-5">
        <h3 class="font-bold text-gray-800 mb-4">😊 满意度分布</h3>
        <canvas ref="satisfactionChartRef" height="180"></canvas>
      </div>
    </div>

    <div class="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <div class="flex border-b border-gray-100 px-5">
        <button @click="activeTab = 'store'" :class="activeTab === 'store' ? 'text-primary-500 border-primary-500' : 'text-gray-500 border-transparent hover:text-gray-700'" class="px-4 py-3 text-sm font-medium border-b-2 transition">🏬 门店维度</button>
        <button @click="activeTab = 'project'" :class="activeTab === 'project' ? 'text-primary-500 border-primary-500' : 'text-gray-500 border-transparent hover:text-gray-700'" class="px-4 py-3 text-sm font-medium border-b-2 transition">💉 项目维度</button>
        <button @click="activeTab = 'doctor'" :class="activeTab === 'doctor' ? 'text-primary-500 border-primary-500' : 'text-gray-500 border-transparent hover:text-gray-700'" class="px-4 py-3 text-sm font-medium border-b-2 transition">👨‍⚕️ 医生维度</button>
        <button @click="activeTab = 'audit'" :class="activeTab === 'audit' ? 'text-primary-500 border-primary-500' : 'text-gray-500 border-transparent hover:text-gray-700'" class="px-4 py-3 text-sm font-medium border-b-2 transition">🎧 质检抽查</button>
      </div>
      <div class="p-5">
        <table v-if="activeTab === 'store'" class="w-full">
          <thead><tr class="border-b border-gray-100"><th class="text-left py-3 text-xs font-medium text-gray-500">门店</th><th class="text-center py-3 text-xs font-medium text-gray-500">总回访</th><th class="text-center py-3 text-xs font-medium text-gray-500">已完成</th><th class="text-center py-3 text-xs font-medium text-gray-500">失访</th><th class="text-center py-3 text-xs font-medium text-gray-500">失访率</th><th class="text-center py-3 text-xs font-medium text-gray-500">满意度</th><th class="text-center py-3 text-xs font-medium text-gray-500">投诉</th></tr></thead>
          <tbody>
            <tr v-for="s in reports.storeStats" :key="s.store" class="border-b border-gray-50 hover:bg-gray-50">
              <td class="py-3 text-sm font-medium text-gray-800">{{ s.store }}</td>
              <td class="py-3 text-sm text-center text-gray-600">{{ s.total }}</td>
              <td class="py-3 text-sm text-center text-green-600 font-medium">{{ s.completed }}</td>
              <td class="py-3 text-sm text-center text-red-500">{{ s.missed }}</td>
              <td class="py-3 text-center">
                <div class="inline-flex items-center">
                  <div class="w-20 h-2 bg-gray-100 rounded-full mr-2 overflow-hidden"><div class="h-full rounded-full" :class="s.rate > 15 ? 'bg-red-500' : s.rate > 10 ? 'bg-yellow-500' : 'bg-green-500'" :style="{width: s.rate * 3 + '%'}"></div></div>
                  <span class="text-sm font-medium" :class="s.rate > 15 ? 'text-red-500' : s.rate > 10 ? 'text-yellow-500' : 'text-green-500'">{{ s.rate }}%</span>
                </div>
              </td>
              <td class="py-3 text-sm text-center text-medical-600 font-medium">{{ s.satisfaction }}%</td>
              <td class="py-3 text-center"><span v-if="s.complaints > 0" class="tag bg-purple-100 text-purple-600">{{ s.complaints }}</span><span v-else class="text-gray-300">-</span></td>
            </tr>
          </tbody>
        </table>
        <table v-if="activeTab === 'project'" class="w-full">
          <thead><tr class="border-b border-gray-100"><th class="text-left py-3 text-xs font-medium text-gray-500">项目</th><th class="text-center py-3 text-xs font-medium text-gray-500">总回访</th><th class="text-center py-3 text-xs font-medium text-gray-500">已完成</th><th class="text-center py-3 text-xs font-medium text-gray-500">失访</th><th class="text-center py-3 text-xs font-medium text-gray-500">失访率</th><th class="text-center py-3 text-xs font-medium text-gray-500">满意度</th></tr></thead>
          <tbody>
            <tr v-for="p in reports.projectStats" :key="p.project" class="border-b border-gray-50 hover:bg-gray-50">
              <td class="py-3 text-sm font-medium text-gray-800">{{ p.project }}</td>
              <td class="py-3 text-sm text-center text-gray-600">{{ p.total }}</td>
              <td class="py-3 text-sm text-center text-green-600 font-medium">{{ p.completed }}</td>
              <td class="py-3 text-sm text-center text-red-500">{{ p.missed }}</td>
              <td class="py-3 text-center">
                <div class="inline-flex items-center">
                  <div class="w-20 h-2 bg-gray-100 rounded-full mr-2 overflow-hidden"><div class="h-full rounded-full" :class="p.rate > 15 ? 'bg-red-500' : p.rate > 10 ? 'bg-yellow-500' : 'bg-green-500'" :style="{width: p.rate * 3 + '%'}"></div></div>
                  <span class="text-sm font-medium" :class="p.rate > 15 ? 'text-red-500' : p.rate > 10 ? 'text-yellow-500' : 'text-green-500'">{{ p.rate }}%</span>
                </div>
              </td>
              <td class="py-3 text-sm text-center text-medical-600 font-medium">{{ p.satisfaction }}%</td>
            </tr>
          </tbody>
        </table>
        <table v-if="activeTab === 'doctor'" class="w-full">
          <thead><tr class="border-b border-gray-100"><th class="text-left py-3 text-xs font-medium text-gray-500">医生</th><th class="text-center py-3 text-xs font-medium text-gray-500">总回访</th><th class="text-center py-3 text-xs font-medium text-gray-500">已完成</th><th class="text-center py-3 text-xs font-medium text-gray-500">失访</th><th class="text-center py-3 text-xs font-medium text-gray-500">失访率</th><th class="text-center py-3 text-xs font-medium text-gray-500">满意度</th></tr></thead>
          <tbody>
            <tr v-for="d in reports.doctorStats" :key="d.doctor" class="border-b border-gray-50 hover:bg-gray-50">
              <td class="py-3 text-sm font-medium text-gray-800">{{ d.doctor }}</td>
              <td class="py-3 text-sm text-center text-gray-600">{{ d.total }}</td>
              <td class="py-3 text-sm text-center text-green-600 font-medium">{{ d.completed }}</td>
              <td class="py-3 text-sm text-center text-red-500">{{ d.missed }}</td>
              <td class="py-3 text-center">
                <div class="inline-flex items-center">
                  <div class="w-20 h-2 bg-gray-100 rounded-full mr-2 overflow-hidden"><div class="h-full rounded-full" :class="d.rate > 15 ? 'bg-red-500' : d.rate > 10 ? 'bg-yellow-500' : 'bg-green-500'" :style="{width: d.rate * 3 + '%'}"></div></div>
                  <span class="text-sm font-medium" :class="d.rate > 15 ? 'text-red-500' : d.rate > 10 ? 'text-yellow-500' : 'text-green-500'">{{ d.rate }}%</span>
                </div>
              </td>
              <td class="py-3 text-sm text-center text-medical-600 font-medium">{{ d.satisfaction }}%</td>
            </tr>
          </tbody>
        </table>
        <div v-if="activeTab === 'audit'" class="space-y-3">
          <div v-for="a in reports.auditSamples" :key="a.id" @click="openAudit(a)" class="p-4 border border-gray-100 rounded-xl hover:border-primary-200 cursor-pointer transition">
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-medical-400 to-medical-600 flex items-center justify-center text-white">🎧</div>
                <div class="ml-4"><div class="font-medium text-gray-800">{{ a.customer }} - {{ a.project }}</div><div class="text-xs text-gray-400 mt-0.5">回访专员：{{ a.agent }} · {{ a.date }}</div></div>
              </div>
              <div class="flex items-center space-x-4">
                <div class="text-right"><div class="text-2xl font-bold" :class="a.score >= 90 ? 'text-green-500' : a.score >= 80 ? 'text-yellow-500' : 'text-red-500'">{{ a.score }}</div><div class="text-xs text-gray-400">质检得分</div></div>
                <span class="tag" :class="a.status === 'pass' ? 'bg-green-100 text-green-600' : a.status === 'review' ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'">{{ a.status === 'pass' ? '✅ 通过' : a.status === 'review' ? '⚠️ 待复核' : '❌ 不合格' }}</span>
              </div>
            </div>
            <div v-if="a.issues.length > 0" class="mt-3 pt-3 border-t border-gray-50"><span class="text-xs text-gray-400">存在问题：</span><span v-for="(iss, ii) in a.issues" :key="ii" class="text-xs text-red-500 ml-2">{{ iss }}{{ ii < a.issues.length - 1 ? '、' : '' }}</span></div>
          </div>
        </div>
      </div>
    </div>

    <transition name="fade">
      <div v-if="selectedAudit" class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6" @click.self="selectedAudit = null">
        <div class="bg-white rounded-2xl w-[700px] shadow-2xl overflow-hidden">
          <div class="p-5 border-b border-gray-100 flex items-center justify-between">
            <div><h3 class="font-bold text-gray-800">质检详情 - {{ selectedAudit.customer }}</h3><p class="text-xs text-gray-400 mt-0.5">{{ selectedAudit.project }} · {{ selectedAudit.date }} · 回访专员：{{ selectedAudit.agent }}</p></div>
            <button @click="selectedAudit = null" class="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400">✕</button>
          </div>
          <div class="p-5 space-y-5">
            <div class="bg-gray-50 rounded-xl p-4 flex items-center">
              <div class="w-12 h-12 rounded-full bg-gradient-to-br from-medical-400 to-medical-600 flex items-center justify-center text-white text-xl">▶️</div>
              <div class="ml-4 flex-1"><div class="h-1.5 bg-gray-200 rounded-full overflow-hidden"><div class="h-full w-2/5 bg-gradient-to-r from-primary-400 to-primary-600 rounded-full"></div></div><div class="flex items-center justify-between mt-2 text-xs text-gray-500"><span>01:23</span><span>03:45</span></div></div>
            </div>
            <div>
              <h4 class="font-medium text-gray-700 mb-2">话术完整性检查</h4>
              <div class="space-y-2">
                <div class="flex items-center justify-between p-3 bg-green-50 rounded-lg text-sm"><span>✅ 问候并自我介绍</span><span class="text-green-600 text-xs font-medium">已覆盖</span></div>
                <div class="flex items-center justify-between p-3 bg-green-50 rounded-lg text-sm"><span>✅ 询问客户恢复情况</span><span class="text-green-600 text-xs font-medium">已覆盖</span></div>
                <div v-if="selectedAudit.issues.includes('未询问用药情况')" class="flex items-center justify-between p-3 bg-red-50 rounded-lg text-sm"><span>❌ 询问用药情况</span><span class="text-red-500 text-xs font-medium">遗漏</span></div>
                <div v-else class="flex items-center justify-between p-3 bg-green-50 rounded-lg text-sm"><span>✅ 询问用药情况</span><span class="text-green-600 text-xs font-medium">已覆盖</span></div>
                <div class="flex items-center justify-between p-3 bg-green-50 rounded-lg text-sm"><span>✅ 提醒注意事项</span><span class="text-green-600 text-xs font-medium">已覆盖</span></div>
              </div>
            </div>
            <div v-if="selectedAudit.issues.length > 0"><h4 class="font-medium text-gray-700 mb-2">质检问题</h4><ul class="space-y-1"><li v-for="(iss, ii) in selectedAudit.issues" :key="ii" class="text-sm text-red-500">• {{ iss }}</li></ul></div>
            <div>
              <h4 class="font-medium text-gray-700 mb-2">质检评分</h4>
              <div class="flex items-center">
                <div class="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden"><div class="h-full rounded-full transition-all" :class="selectedAudit.score >= 90 ? 'bg-gradient-to-r from-green-400 to-green-500' : selectedAudit.score >= 80 ? 'bg-gradient-to-r from-yellow-400 to-yellow-500' : 'bg-gradient-to-r from-red-400 to-red-500'" :style="{width: selectedAudit.score + '%'}"></div></div>
                <span class="ml-4 text-3xl font-bold" :class="selectedAudit.score >= 90 ? 'text-green-500' : selectedAudit.score >= 80 ? 'text-yellow-500' : 'text-red-500'">{{ selectedAudit.score }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
  `
};

const app = createApp(App);
app.component('today-page', TodayPage);
app.component('customers-page', CustomersPage);
app.component('templates-page', TemplatesPage);
app.component('alerts-page', AlertsPage);
app.component('reports-page', ReportsPage);
app.mount('#app');