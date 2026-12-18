"""Optional developer smoke test; requires Python playwright and Chromium. No network."""
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':393,'height':852}, reduced_motion='reduce')
    errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(Path(__file__).with_name('style-pilot.html').read_text(), wait_until='load')
    assert 'Curated sample' in page.locator('#status').inner_text()
    page.get_by_role('button',name='Mannequin',exact=True).click()
    assert page.locator('#stage').get_attribute('data-mode')=='mannequin'
    page.locator('#preset').select_option('rugged')
    assert page.locator('#sel-shoe').input_value()=='boot'
    page.get_by_role('button',name='Lock footwear').click()
    page.locator('#preset').select_option('vintage')
    assert page.locator('#sel-shoe').input_value()=='boot' and 'locked' in page.locator('#status').inner_text()
    page.locator('#available-bottom').uncheck()
    page.locator('#suggest').click()
    assert 'No strong outfit' in page.locator('#status').inner_text()
    page.locator('#available-bottom').check()
    page.locator('#suggest').click()
    assert 'curated sample' in page.locator('#status').inner_text().lower()
    page.locator('#lock').click()
    page.locator('#preset').select_option('everyday')
    assert page.locator('#sel-shoe').input_value()=='runner'
    page.locator('#sel-accessory').select_option('none')
    page.locator('#sel-accessory').select_option('watch')
    assert page.locator('#g-accessory').inner_html()
    page.locator('#sel-bottom').select_option('none')
    assert 'No strong outfit' in page.locator('#status').inner_text()
    page.locator('#sel-bottom').select_option('sweat')
    page.locator('#swatches button').first.click()
    assert 'Unvalidated' in page.locator('#status').inner_text()
    page.get_by_role('button',name='Worn',exact=True).click()
    assert page.locator('#wornEmpty').is_visible()
    page.get_by_role('button',name='Layout',exact=True).click()
    assert page.locator('#stage').get_attribute('data-mode')=='layout'
    assert not errors, errors
    print('PASS: initial load, mode switching, presets, shoe lock, abstention, availability recovery, remove/restore, experimental recolor, worn empty state; no JS errors.')
    browser.close()
