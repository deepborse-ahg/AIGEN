import zipfile, xml.etree.ElementTree as ET, os, shutil
src=r'C:\Users\deepg\Documents\Codex\GEN-SERV\Finalpresentation_5min.pptx'
tmp=r'C:\Users\deepg\Documents\Codex\GEN-SERV\Finalpresentation_5min_tmp.pptx'
ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
ET.register_namespace('', ns['p'])
ET.register_namespace('r', ns['r'])
remove_indices={4,5,8,12}  # 1-based in current deck
with zipfile.ZipFile(src,'r') as zin:
    files={name:zin.read(name) for name in zin.namelist()}

pres=ET.fromstring(files['ppt/presentation.xml'])
rels=ET.fromstring(files['ppt/_rels/presentation.xml.rels'])

sldIdLst=pres.find('p:sldIdLst',ns)
rel_by_id={rel.attrib['Id']:rel for rel in rels}
all_sld=list(sldIdLst)

new_sld=[]
remove_rids=set()
for idx,sld in enumerate(all_sld,1):
    rid=sld.attrib['{'+ns['r']+'}id']
    if idx in remove_indices:
        remove_rids.add(rid)
    else:
        new_sld.append(sld)

# replace slide list
for s in list(sldIdLst):
    sldIdLst.remove(s)
for s in new_sld:
    sldIdLst.append(s)

# remove corresponding relationships
for rel in list(rels):
    if rel.attrib.get('Id') in remove_rids:
        rels.remove(rel)

files['ppt/presentation.xml']=ET.tostring(pres,encoding='utf-8',xml_declaration=True)
files['ppt/_rels/presentation.xml.rels']=ET.tostring(rels,encoding='utf-8',xml_declaration=True)

# write new zip
with zipfile.ZipFile(tmp,'w',zipfile.ZIP_DEFLATED) as zout:
    for name,data in files.items():
        zout.writestr(name,data)

# replace original copy atomically
os.replace(tmp,src)
print('updated',src)
