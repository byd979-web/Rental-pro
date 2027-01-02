declare module "*.js?v403" {export function remoteText(file:Blob,crop?:number,width?:number,rot?:number):Promise<string|null>}

declare module 'https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs' {
 interface Sheet { [key:string]:unknown }
 interface Book {SheetNames:string[];Sheets:Record<string,Sheet>}
 export function read(data:ArrayBuffer):Book;
 export function write(book:Book,options:{bookType:'xlsx';type:'array'}):ArrayBuffer;
 export const utils:{book_new():Book;book_append_sheet(book:Book,sheet:Sheet,name:string):void;json_to_sheet(rows:Record<string,unknown>[]):Sheet;sheet_to_json(sheet:Sheet,options:{defval?:unknown}):Record<string,unknown>[]};
}
