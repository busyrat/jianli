from pathlib import Path
import pypdfium2 as pdf
from collections import Counter
a,b=Path('tmp/reference'),Path('tmp/candidate')
issues=[]
count=0
for file in sorted(a.glob('*.pdf')):
 src=pdf.PdfDocument(file)
 dst=pdf.PdfDocument(b/file.name)
 assert len(src)==len(dst),file
 for i in range(len(src)):
  l,r=src[i],dst[i]
  assert l.get_size()==r.get_size()
  left,right=l.render(scale=1.5),r.render(scale=1.5)
  if bytes(left.buffer)!=bytes(right.buffer):issues.append((file.name,i+1))
  count+=1
print('Pages',count,'visual differences',issues)
assert count>0 and not issues
