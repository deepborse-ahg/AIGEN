from pptx import Presentation
prs=Presentation('Finalpresentation_5min.pptx')
print('slides', len(prs.slides))
for i,s in enumerate(prs.slides,1):
    texts=[]
    for sh in s.shapes:
        if hasattr(sh,'text'):
            t=sh.text.strip().replace('\n',' | ')
            if t:
                texts.append(t)
    title=s.shapes.title.text.strip().replace('\n',' | ') if s.shapes.title and s.shapes.title.text else ''
    preview=' || '.join(texts[:5])
    print(f'{i:02d}. TITLE: {title}')
    if preview:
        print('    ',preview[:300])
