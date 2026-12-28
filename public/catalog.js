const {products,kurtis,pairs,sizes}=await fetch("/api/catalog").then(response=>response.json())
export {products,kurtis,pairs,sizes}
export const money=n=>'₹'+n.toLocaleString('en-IN')
export const stock=(id,size)=>kurtis.includes(id)?products[id].stock[sizes.indexOf(size)]||0:products[id].stock
export const picture=id=>'./assets/'+id+'.webp'
