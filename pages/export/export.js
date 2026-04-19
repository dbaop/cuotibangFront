const API_BASE = 'http://localhost:8000';

Page({
  data: {
    questionIds: [],
    studentName: '',
    title: '错题重练',
    exportType: 'pdf',
    loading: false,
    downloadUrl: ''
  },

  onLoad(options) {
    if (options.ids) {
      this.setData({ questionIds: options.ids.split(',').map(Number) });
    }
  },

  onStudentNameChange(e) {
    this.setData({ studentName: e.detail.value });
  },

  onTitleChange(e) {
    this.setData({ title: e.detail.value });
  },

  onExportTypeChange(e) {
    this.setData({ exportType: e.detail.value });
  },

  async onExport() {
    if (this.data.loading) return;

    this.setData({ loading: true });

    try {
      const url = this.data.exportType === 'pdf'
        ? API_BASE + '/api/export/pdf'
        : API_BASE + '/api/export/word';

      const res = await this.request(url, {
        question_ids: this.data.questionIds,
        student_name: this.data.studentName,
        title: this.data.title
      });

      this.setData({ downloadUrl: res.download_url });
      wx.showToast({ title: '生成成功' });
    } catch (err) {
      console.error(err);
      wx.showToast({ title: '导出失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  onDownload() {
    if (!this.data.downloadUrl) return;

    const fullUrl = API_BASE + this.data.downloadUrl;
    const filename = this.data.downloadUrl.split('/').pop();

    wx.showLoading({ title: '下载中...' });

    wx.downloadFile({
      url: fullUrl,
      success: (res) => {
        const tempFile = res.tempFilePath;

        if (this.data.exportType === 'pdf') {
          wx.openDocument({
            filePath: tempFile,
            fileType: 'pdf',
            success: () => wx.hideLoading(),
            fail: () => {
              wx.hideLoading();
              wx.showToast({ title: '打开失败', icon: 'none' });
            }
          });
        } else {
          wx.openDocument({
            filePath: tempFile,
            fileType: 'docx',
            success: () => wx.hideLoading(),
            fail: () => {
              wx.hideLoading();
              wx.showToast({ title: '打开失败', icon: 'none' });
            }
          });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '下载失败', icon: 'none' });
      }
    });
  },

  request(url, data) {
    return new Promise((resolve, reject) => {
      wx.request({
        url,
        method: 'POST',
        data,
        header: { 'Content-Type': 'application/json' },
        success: (res) => {
          if (res.statusCode === 200) resolve(res.data);
          else reject(res);
        },
        fail: reject
      });
    });
  }
});
