import zipfile, xml.etree.ElementTree as ET, re
p=r'C:\Users\deepg\Documents\Codex\GEN-SERV\Finalpresentation_5min.pptx'
ns={'a':'http://schemas.openxmlformats.org/drawingml/2006/main','p':'http://schemas.openxmlformats.org/presentationml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
with zipfile.ZipFile(p) as z:
    pres=ET.fromstring(z.read('ppt/presentation.xml'))
    sldids=pres.find('p:sldIdLst',ns)
    # map rId->target
    rels=ET.fromstring(z.read('ppt/_rels/presentation.xml.rels'))
    rmap={rel.attrib['Id']:rel.attrib['Target'] for rel in rels}
    order=[]
    for s in sldids:
        rid=s.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']
        order.append(rmap[rid])
    print('slides',len(order))
    for i,tgt in enumerate(order,1):
        xml=ET.fromstring(z.read('ppt/'+tgt))
        texts=[t.text.strip() for t in xml.findall('.//a:t',ns) if t.text and t.text.strip()]
        title=''
        for sp in xml.findall('.//p:sp',ns):
            ph=sp.find('.//p:nvPr/p:nvSpPr/p:nvPr/p:ph',ns)
            # fallback: first non-empty
            ts=[t.text.strip() for t in sp.findall('.//a:t',ns) if t.text and t.text.strip()]
            if not ts: continue
            if title=='': title=' '.join(ts)
        joined=' | '.join(texts)
        print(f'{i:02d}. {title[:100]}')
        print('   ',joined[:220])
