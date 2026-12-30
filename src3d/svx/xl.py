import json
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.worksheet.table import Table,TableStyleInfo
R=json.load(open('table.json')); wb=Workbook(); wb.remove(wb.active)
order=['gun','sword','lance','rogue','priest','mage','mech','tamer']; hd=PatternFill('solid',fgColor='F3F3F3')
def sheet(n,H,rows,w):
    ws=wb.create_sheet(n); ws.append(H)
    for r in rows: ws.append(r)
    for c in ws[1]: c.fill=hd
    for i,x in enumerate(w): ws.column_dimensions['ABCDEFG'[i]].width=x
    for r in ws.iter_rows(min_row=2):
        for c in r: c.alignment=Alignment(wrap_text=True,vertical='top')
    for r in ws.iter_rows(min_row=2,max_col=1):
        r[0].font=Font(bold=True)
    ws.freeze_panes='B2'; return ws
for c in order:
    rr=[r for r in R if r[8]==c]; f=[]; [f.append(r[1]) for r in rr if r[1] not in f]
    rr.sort(key=lambda r:(r[9],r[2],r[10]))
    sheet('·'.join(f),['스킬','전설 변형','신화 변형','단계','형태'],[[r[3],f'{r[4]}: {r[5]}',f'{r[6]}: {r[7]}',r[2],r[1]] for r in rr],[17,36,36,7,11])
sheet('공통 규칙',['항목','전설','신화'],[
 ['스킬의 모습','원래 동작은 그대로 두고 효과가 하나 더해짐','공격 방식이 완전히 바뀜'],
 ['정신력(MP)','원래대로 소모','소모하지 않음'],
 ['재사용 대기','원래대로','1~3단계는 대기 없이 이어서 사용, 5단계 이상은 절반'],
 ['위력','원래 위력 + 추가 효과','이어서 쓸 수 있는 만큼 한 번의 위력을 맞춤'],
 ['붙는 곳','전설 무기·보조무기에 스킬 하나','신화 무기·보조무기에 스킬 하나'],
 ['대상 스킬','모든 공격 스킬(단계 제한 없음)','모든 공격 스킬(단계 제한 없음)'],
 ['빠진 스킬','버프·켜 두는 스킬·소환·덫·회복','버프·켜 두는 스킬·소환·덫·회복']],[17,36,36])
wb.save('skill_forms.xlsx'); print([ (w.title,w.max_row-1) for w in wb])
