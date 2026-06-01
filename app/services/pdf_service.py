import fitz
#package of PyMuPDF

async def extract_file(file):
    contents = await file.read()

    doc = fitz.open(stream = contents,filetype = "pdf")

    text = ""
    for page in doc:
        text+= page.get_text()

    return text