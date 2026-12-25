# Junta o mqtt.min.js no index.html -> dist/index.html (ficheiro único para o site)
import os
s=open('app/index.html').read();m=open('app/mqtt.min.js').read().replace('</script','<\\/script')
os.makedirs('dist',exist_ok=True)
open('dist/index.html','w').write(s.replace('<script src="mqtt.min.js"></script>','<script>'+m+'</script>'))
print('ok dist/index.html')
