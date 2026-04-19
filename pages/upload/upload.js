const API_BASE = 'http://localhost:8000';

Page({
  data: {
    originalImage: '',
    erasedImage: '',
    processing: false,
    processed: false,
    questionId: null
  },

  onLoad() {
    // 检查是否有图片传入
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    if (currentPage.options && currentPage.options.imagePath) {
      this.uploadImage(currentPage.options.imagePath);
    }
  },

  // 选择图片
  chooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const imagePath = res.tempFilePaths[0];
        this.setData({ originalImage: imagePath });
        this.uploadImage(imagePath);
      }
    });
  },

  // 上传图片
  uploadImage(filePath) {
    this.setData({ processing: true, processed: false });

    wx.uploadFile({
      url: API_BASE + '/api/upload',
      filePath: filePath,
      name: 'file',
      formData: {
        subject: '未分类',
        title: ''
      },
      success: (res) => {
        if (res.statusCode === 200) {
          const data = JSON.parse(res.data);
          this.setData({ questionId: data.id });
          // 直接用原图显示
          this.setData({
            erasedImage: API_BASE + '/api/file/download/' + data.original_image,
            processing: false,
            processed: true
          });
          wx.showToast({ title: '添加成功', icon: 'success' });
        } else {
          this.handleError('上传失败');
        }
      },
      fail: () => {
        this.handleError('上传失败');
      }
    });
  },

  // 继续添加
  continueAdd() {
    this.chooseImage();
  },

  // 返回首页
  goHome() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  // 去错题列表选择
  goToList() {
    wx.switchTab({ url: '/pages/question/question' });
  },

  handleError(msg) {
    this.setData({ processing: false, processed: false });
    wx.showToast({ title: msg, icon: 'none' });
  }
});
