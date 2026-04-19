const app = getApp();
const API_BASE = 'http://localhost:8000';

Page({
  data: {
    questions: [],
    selectedIds: [],
    loading: false,
    hasMore: true,
    page: 0,
    pageSize: 20
  },

  onLoad() {
    this.loadQuestions();
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    this.setData({ page: 0, questions: [], hasMore: true });
    this.loadQuestions();
  },

  async loadQuestions() {
    if (this.data.loading || !this.data.hasMore) return;

    this.setData({ loading: true });

    try {
      const res = await this.request('/api/question/list', {
        skip: this.data.page * this.data.pageSize,
        limit: this.data.pageSize
      });

      const questions = res.items.map(q => ({
        ...q,
        imageUrl: this.getImageUrl(q)
      }));

      this.setData({
        questions: this.data.page === 0 ? questions : [...this.data.questions, ...questions],
        hasMore: res.items.length === this.data.pageSize,
        page: this.data.page + 1
      });
    } catch (err) {
      console.error(err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  getImageUrl(question) {
    const imagePath = question.erased_image || question.processed_image || question.original_image;
    const filename = imagePath.split('/').pop();
    return API_BASE + '/api/file/download/' + filename;
  },

  request(url, params = {}) {
    return new Promise((resolve, reject) => {
      const query = Object.entries(params).map(([k, v]) => `${k}=${v}`).join('&');
      wx.request({
        url: API_BASE + url + (query ? '?' + query : ''),
        success: (res) => {
          if (res.statusCode === 200) resolve(res.data);
          else reject(res);
        },
        fail: reject
      });
    });
  },

  // 选择题目
  onSelect(e) {
    const id = e.currentTarget.dataset.id;
    const selected = this.data.selectedIds;
    const index = selected.indexOf(id);

    if (index > -1) {
      selected.splice(index, 1);
    } else {
      selected.push(id);
    }

    this.setData({ selectedIds: selected });
  },

  // 全选
  onSelectAll() {
    if (this.data.selectedIds.length === this.data.questions.length) {
      this.setData({ selectedIds: [] });
    } else {
      this.setData({
        selectedIds: this.data.questions.map(q => q.id)
      });
    }
  },

  // 删除选中
  async onDeleteSelected() {
    if (this.data.selectedIds.length === 0) return;

    wx.showModal({
      title: '确认删除',
      content: `确定删除选中的 ${this.data.selectedIds.length} 道错题？`,
      success: async (res) => {
        if (res.confirm) {
          // TODO: 调用删除API
          wx.showToast({ title: '删除功能待开发', icon: 'none' });
        }
      }
    });
  },

  // 导出选中
  onExportSelected() {
    if (this.data.selectedIds.length === 0) {
      wx.showToast({ title: '请先选择题目', icon: 'none' });
      return;
    }

    wx.navigateTo({
      url: '/pages/export/export?ids=' + this.data.selectedIds.join(',')
    });
  },

  onReachBottom() {
    this.loadQuestions();
  }
});
