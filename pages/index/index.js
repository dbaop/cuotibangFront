const API_BASE = 'http://localhost:8000';

Page({
  data: {},

  onCamera() {
    wx.chooseImage({
      count: 1,
      sourceType: ['camera'],
      success: (res) => {
        const imagePath = res.tempFilePaths[0];
        wx.navigateTo({
          url: '/pages/upload/upload?imagePath=' + encodeURIComponent(imagePath)
        });
      }
    });
  },

  onAlbum() {
    wx.chooseImage({
      count: 1,
      sourceType: ['album'],
      success: (res) => {
        const imagePath = res.tempFilePaths[0];
        wx.navigateTo({
          url: '/pages/upload/upload?imagePath=' + encodeURIComponent(imagePath)
        });
      }
    });
  }
});
