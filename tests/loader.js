await new Promise((resolve,reject)=>{let s=document.createElement('script');s.src=new URL('fixed.js',import.meta.url);s.onload=resolve;s.onerror=reject;document.head.append(s)})
