import {test,expect} from '@playwright/test'
test('check guest transfer tools',async ({page})=>{
 await page.goto('/')
 await expect(page.getByText('Linux Online')).toBeVisible({timeout:40000})
 await page.getByRole('button',{name:'Terminal',exact:true}).click()
 await page.keyboard.type('echo test | base64 | base64 -d | sha256sum; mv --help; ls -ld /work; echo ALL-DONE')
 await page.keyboard.press('Enter')
 const screen=page.locator('.xterm-rows')
 await expect(screen).toContainText(/ALL-DONE\s*root@atlas/)
 console.log(await screen.textContent())
})
