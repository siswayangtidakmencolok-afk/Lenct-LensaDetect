**PERKENALAN**
Halo semuanya, perkenalkan nama saya Fhazwan, dan saya merupakan bagian dari tim pengembangan CircuLens AI.

Dalam proyek ini, peran saya berfokus pada persiapan dataset dan anotasi data untuk pengembangan model artificial intelligence.

Saya membantu menambahkan gambar cabai ke platform anotasi, kemudian membuat label berdasarkan kondisi visual cabai. Saya juga memberikan bounding box pada setiap objek agar model dapat mempelajari lokasi dan kategori objek yang terdapat dalam gambar.

Setelah proses anotasi selesai, dataset diperiksa dan diekspor untuk digunakan dalam proses training dan evaluasi model.
mengenali kondisi cabai secara akurat.

Melalui CircuLens, kami ingin mengembangkan aplikasi berbasis computer vision yang membantu pengguna mendapatkan informasi awal mengenai kondisi cabai melalui gambar.

**DEMO CIRCULENS**
Sekarang, saya akan menunjukkan bagaimana CircuLens bekerja melalui website yang telah kami kembangkan.

Saat pengguna membuka CircuLens, pengguna akan melihat halaman Dashboard. Halaman ini menjadi titik awal untuk memahami aplikasi dan mengakses fitur-fitur utama yang tersedia.

*** Highlight dampak CircuLens bagi petani Bahasa Indonesia ***
Salah satu tujuan utama CircuLens adalah membantu petani dalam proses pemeriksaan kondisi cabai.

Dalam praktiknya, petani perlu memeriksa kondisi hasil panen sebelum melakukan penyortiran atau distribusi. Pemeriksaan secara manual dapat menjadi lebih menantang ketika jumlah cabai yang harus diperiksa cukup banyak.

CircuLens menawarkan pendekatan berbasis computer vision untuk membantu mengenali kondisi visual cabai melalui gambar. Dengan menampilkan lokasi objek dan kategori kondisi yang terdeteksi, aplikasi ini dapat memberikan informasi awal yang membantu proses pemeriksaan dan penyortiran

*** kenapa memilih cabai?? ***
Dengan memilih cabai, kami ingin memulai dari masalah pertanian yang spesifik dan relevan secara lokal, kemudian mengeksplorasi bagaimana teknologi AI dapat dikembangkan untuk membantu kebutuhan yang lebih luas.

*** Teknlogi yang dibangun ***
CircuLens dibangun menggunakan React, TypeScript, dan Vite untuk frontend, serta Python dan FastAPI untuk backend.

Kami menggunakan YOLOv8 untuk mendeteksi kondisi cabai. Saat pengguna mengunggah gambar, gambar dikirim melalui API ke sistem AI untuk dianalisis.

terimakasih wassalamualaikum warahmatullahiwabarakatuh