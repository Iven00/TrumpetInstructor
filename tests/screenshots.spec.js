const { test, expect } = require('@playwright/test');

const pages = [
  { name: 'index', url: '/', title: '銅管小號流行樂訓練教材' },
  { name: 'unit1', url: '/unit1.html', title: '第 1 單元' },
  { name: 'unit2', url: '/unit2.html', title: '第 2 單元' },
  { name: 'unit3', url: '/unit3.html', title: '第 3 單元' },
  { name: 'unit4', url: '/unit4.html', title: '第 4 單元' },
  { name: 'unit5', url: '/unit5.html', title: '第 5 單元' },
  { name: 'unit6', url: '/unit6.html', title: '第 6 單元' },
];

for (const page of pages) {
  test.describe(`${page.name} 頁面測試`, () => {
    test(`${page.name} 應正常載入並顯示標題`, async ({ page: playwrightPage }) => {
      await playwrightPage.goto(page.url);
      await expect(playwrightPage).toHaveTitle(new RegExp(page.title));
    });

    test(`${page.name} 截圖`, async ({ page: playwrightPage }, testInfo) => {
      await playwrightPage.goto(page.url);
      await playwrightPage.waitForLoadState('networkidle');
      
      const viewport = playwrightPage.viewportSize();
      const deviceType = viewport.width >= 1024 ? 'desktop' : 'mobile';
      
      await playwrightPage.screenshot({
        path: `screenshots/${page.name}-${deviceType}-${viewport.width}x${viewport.height}.png`,
        fullPage: true
      });
    });
  });
}

test.describe('index.html 單元狀態測試', () => {
  test('所有單元應顯示「可練習」或「練習中」', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const statuses = await page.locator('.unit-status').allTextContents();
    
    for (const status of statuses) {
      expect(['可練習', '練習中', '已完成']).toContain(status.trim());
    }
    
    expect(statuses.some(s => s.includes('待解鎖'))).toBe(false);
  });
});

test.describe('unit6.html 總驗收測試', () => {
  test('應顯示 24 小節完整曲與三段落切換', async ({ page }) => {
    await page.goto('/unit6.html');
    await page.waitForLoadState('networkidle');
    
    await expect(page.getByRole('heading', { name: /光年之外的回聲/ })).toBeVisible();
    
    await expect(page.getByText('24 小節').first()).toBeVisible();
    
    await expect(page.getByText('完成第一階段').first()).toBeVisible();
  });
  
  test('慶祝橫幅應該存在', async ({ page }) => {
    await page.goto('/unit6.html');
    await page.waitForLoadState('networkidle');
    
    await expect(page.locator('.celebration-banner')).toBeVisible();
    await expect(page.getByText('恭喜完成第一階段').first()).toBeVisible();
  });
});
