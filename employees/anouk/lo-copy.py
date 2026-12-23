# Runs in LibreOffice's own python: fill a sheet, select it, Copy, and hold the clipboard.
import sys, time, subprocess, uno
from com.sun.star.beans import PropertyValue
from com.sun.star.lang import Locale

def prop(n, v):
    p = PropertyValue(); p.Name = n; p.Value = v; return p

office, profile = sys.argv[1], sys.argv[2]
proc = subprocess.Popen([office, '-env:UserInstallation=file://' + profile, '--norestore', '--nologo',
                         '--accept=pipe,name=probe;urp;'])
ctx = None
local = uno.getComponentContext()
resolver = local.ServiceManager.createInstanceWithContext('com.sun.star.bridge.UnoUrlResolver', local)
for _ in range(120):
    try:
        ctx = resolver.resolve('uno:pipe,name=probe;urp;StarOffice.ComponentContext'); break
    except Exception:
        time.sleep(0.5)
desktop = ctx.ServiceManager.createInstanceWithContext('com.sun.star.frame.Desktop', ctx)
doc = desktop.loadComponentFromURL('private:factory/scalc', '_blank', 0, ())
sheet = doc.Sheets.getByIndex(0)
formats = doc.NumberFormats
def fmt(code, lang='en', country='US'):
    loc = Locale(lang, country, '')
    k = formats.queryKey(code, loc, False)
    return k if k != -1 else formats.addNew(code, loc)

def text(r, c, s): sheet.getCellByPosition(c, r).setString(s)
def num(r, c, v, code=None):
    cell = sheet.getCellByPosition(c, r); cell.setValue(float(v))
    if code: cell.NumberFormat = fmt(code)

head = ['Title', 'Method', 'Price', 'Made on', 'Vegan', 'Note']
for c, h in enumerate(head): text(0, c, h)
text(1, 0, '김치찌개'); text(1, 1, '1. 김치를 볶는다\n2. 물을 붓는다'); num(1, 2, 12000, '[$₩-412]#,##0'); num(1, 3, 46380, 'MM/DD/YYYY'); sheet.getCellByPosition(4, 1).setFormula('=TRUE()'); text(1, 5, 'say "hi"')
text(2, 0, '"Quoted" soup'); text(2, 1, 'a\ttab inside'); num(2, 2, 1234567.5, '#,##0.00'); num(2, 3, 46380); sheet.getCellByPosition(4, 2).setFormula('=FALSE()'); text(2, 5, '"starts with a quote')
# row 3: blank in the middle of the range
text(4, 0, '  spaces  '); text(4, 1, 'ends with newline\n'); num(4, 2, 0.25, '0%'); num(4, 3, 46380, 'D MMM YYYY'); text(4, 4, 'yes'); text(4, 5, '')
text(5, 0, '007'); text(5, 1, '"whole cell in quotes"'); num(5, 2, 12345678901234); num(5, 3, 46380, 'YYYY-MM-DD'); text(5, 5, 'multi\n"line" with quotes')

frame = doc.CurrentController.Frame
doc.CurrentController.select(sheet.getCellRangeByName('A1:F6'))
helper = ctx.ServiceManager.createInstanceWithContext('com.sun.star.frame.DispatchHelper', ctx)
helper.executeDispatch(frame, '.uno:Copy', '', 0, ())
print('copied', flush=True)
sys.stdin.readline()
doc.close(True)
try: desktop.terminate()
except Exception: pass
proc.wait(timeout=30)
