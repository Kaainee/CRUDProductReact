import { useEffect, useMemo, useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Table,
  Toast,
  ToastContainer,
} from "react-bootstrap";

export default function App() {
  const initialProducts = useMemo(
    () => [
      {
        id: 1,
        name: "Nasi Goreng",
        description: "Nasi goreng spesial dengan telur dan ayam",
        harga: 25000,
        kategori: "Makanan",
        tanggalRilis: "2025-10-01",
        stok: 50,
        produkAktif: true,
      },
      {
        id: 2,
        name: "Es Teh Manis",
        description: "Minuman teh manis disajikan dingin",
        harga: 5000,
        kategori: "Minuman",
        tanggalRilis: "2025-10-01",
        stok: 100,
        produkAktif: true,
      },
    ],
    []
  );

  const [products, setProducts] = useState(() => {
    const savedProducts = localStorage.getItem("pos_products");
    if (savedProducts) {
      try {
        return JSON.parse(savedProducts);
      } catch (e) {
        console.error("Gagal parse data localStorage", e);
        localStorage.removeItem("pos_products");
      }
    }
    return initialProducts;
  });

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastVariant, setToastVariant] = useState("success"); // 'success' | 'danger'
  const [harga, setHarga] = useState("");
  const [kategori, setKategori] = useState(""); // Kategori
  const [tanggalRilis, setTanggalRilis] = useState("");
  const [stok, setStok] = useState(0);
  const [produkAktif, setProdukAktif] = useState(true);

  const categoriesList = [
    "Makanan",
    "Minuman",
    "Elektronik",
    "Pakaian",
    "Sembako",
  ];

  useEffect(() => {
    localStorage.setItem("pos_products", JSON.stringify(products));
  }, [products]);

  const validate = () => {
    const newErrors = {};
    const trimmedName = name.trim();

    if (!trimmedName) {
      newErrors.name = "Nama Produk wajib diisi.";
    } else if (trimmedName.length > 100) {
      newErrors.name = "Maksimal 100 karakter.";
    } else {
      const isDuplicate = products.some(
        (p) =>
          p.name.toLowerCase() === trimmedName.toLowerCase() &&
          p.id !== editingId
      );
      if (isDuplicate) {
        newErrors.name = "Nama Produk sudah ada.";
      }
    }

    if (description.trim().length <= 0) {
      newErrors.description = "Harap Isi Deskripsi.";
    } else if (description.length > 200) {
      newErrors.description = "Deskripsi maksimal 200 karakter.";
    }

    const hargaNum = parseFloat(harga);
    if (!harga) {
      newErrors.harga = "Harga wajib diisi.";
    } else if (isNaN(hargaNum) || hargaNum <= 0) {
      newErrors.harga = "Harga harus angka positif lebih dari 0.";
    }

    if (!kategori) {
      newErrors.kategori = "Kategori wajib dipilih.";
    }

    if (!tanggalRilis) {
      newErrors.tanggalRilis = "Tanggal rilis wajib diisi.";
    } else {
      const tgl = new Date(tanggalRilis);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (tgl > today) {
        newErrors.tanggalRilis = "Tanggal rilis tidak boleh di masa depan.";
      }
    }

    // 6. Validasi Stok
    const stokNum = parseInt(stok, 10);
    if (stok === "" || stok === null) {
      newErrors.stok = "Stok wajib diisi.";
    } else if (isNaN(stokNum) || stokNum < 0) {
      // Sesuai tabel: min 0
      newErrors.stok = "Stok harus angka dan minimal 0.";
    }

    // 7. Produk Aktif (Boolean, biasanya tidak perlu validasi khusus)

    return newErrors;
  };

  const resetForm = () => {
    setName("");
    setDescription("");
    setHarga("");
    setKategori("");
    setTanggalRilis("");
    setStok(0);
    setProdukAktif(true);

    setErrors({});
    setEditingId(null);
  };

  const showToastMsg = (message, variant = "success") => {
    setToastMessage(message);
    setToastVariant(variant);
    setShowToast(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length !== 0) {
      showToastMsg("Periksa kembali input Anda.", "danger");
      return;
    }

    if (editingId === null) {
      const newProduct = {
        id: Date.now(),
        name: name.trim(),
        description: description.trim(),
        harga: parseFloat(harga),
        kategori: kategori,
        tanggalRilis: tanggalRilis,
        stok: parseInt(stok, 10),
        produkAktif: produkAktif,
      };
      setProducts((prev) => [newProduct, ...prev]);
      resetForm();
      showToastMsg("Produk berhasil ditambahkan.", "success");
    } else {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingId
            ? {
                ...p,
                name: name.trim(),
                description: description.trim(),
                harga: parseFloat(harga),
                kategori: kategori,
                tanggalRilis: tanggalRilis,
                stok: parseInt(stok, 10),
                produkAktif: produkAktif,
              }
            : p
        )
      );
      resetForm();
      showToastMsg("Produk berhasil diperbarui.", "success");
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setName(product.name);
    setDescription(product.description || "");
    setHarga(product.harga.toString());
    setKategori(product.kategori);
    setTanggalRilis(product.tanggalRilis);
    setStok(product.stok.toString());
    setProdukAktif(product.produkAktif);

    setErrors({});
  };

  const handleDelete = (id) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    const ok = window.confirm(`Hapus Produk "${target.name}"?`);
    if (!ok) return;

    setProducts((prev) => prev.filter((p) => p.id !== id));
    if (editingId === id) resetForm();
    showToastMsg("Produk berhasil dihapus.", "success");
  };

  const descriptionCount = `${description.length}/200`;
  const isEditing = editingId !== null;

  return (
    <Container className="py-4">
      <Row>
        <Col lg={5}>
          <Card className="mb-4">
            <Card.Header as="h5">
              {isEditing ? "Edit Produk" : "Tambah Produk"}
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit} noValidate>
                <Form.Group className="mb-3" controlId="productName">
                  <Form.Label>Nama Produk</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Contoh: Sembako"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name)
                        setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    isInvalid={!!errors.name}
                    maxLength={50}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.name}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3" controlId="productDescription">
                  <Form.Label>Deskripsi</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Tulis deskripsi produk (maks. 200 karakter)"
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      if (errors.description)
                        setErrors((prev) => ({
                          ...prev,
                          description: undefined,
                        }));
                    }}
                    isInvalid={!!errors.description}
                    maxLength={200}
                  />
                  <div className="d-flex justify-content-between">
                    <Form.Text muted>
                      Berikan deskripsi singkat produk.
                    </Form.Text>
                    <Form.Text muted>{descriptionCount}</Form.Text>
                  </div>
                  <Form.Control.Feedback type="invalid">
                    {errors.description}
                  </Form.Control.Feedback>
                </Form.Group>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="productHarga">
                      <Form.Label>Harga</Form.Label>
                      <Form.Control
                        type="number"
                        placeholder="Contoh: 50000"
                        value={harga}
                        onChange={(e) => {
                          setHarga(e.target.value);
                          if (errors.harga)
                            setErrors((prev) => ({
                              ...prev,
                              harga: undefined,
                            }));
                        }}
                        isInvalid={!!errors.harga}
                        min="0"
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.harga}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="productKategori">
                      <Form.Label>Kategori</Form.Label>
                      <Form.Select
                        value={kategori}
                        onChange={(e) => {
                          setKategori(e.target.value);
                          if (errors.kategori)
                            setErrors((prev) => ({
                              ...prev,
                              kategori: undefined,
                            }));
                        }}
                        isInvalid={!!errors.kategori}
                      >
                        <option value="">-- Pilih Kategori --</option>
                        {categoriesList.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {errors.kategori}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group
                      className="mb-3"
                      controlId="productTanggalRilis"
                    >
                      <Form.Label>Tanggal Rilis</Form.Label>
                      <Form.Control
                        type="date"
                        value={tanggalRilis}
                        onChange={(e) => {
                          setTanggalRilis(e.target.value);
                          if (errors.tanggalRilis)
                            setErrors((prev) => ({
                              ...prev,
                              tanggalRilis: undefined,
                            }));
                        }}
                        isInvalid={!!errors.tanggalRilis}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.tanggalRilis}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="productStok">
                      <Form.Label>Stok</Form.Label>
                      <Form.Control
                        type="number"
                        placeholder="0"
                        value={stok}
                        onChange={(e) => {
                          setStok(e.target.value);
                          if (errors.stok)
                            setErrors((prev) => ({ ...prev, stok: undefined }));
                        }}
                        isInvalid={!!errors.stok}
                        min="0"
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.stok}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3" controlId="productAktif">
                  <Form.Check
                    type="switch"
                    label="Produk Aktif (Tampilkan di toko)"
                    checked={produkAktif}
                    onChange={(e) => setProdukAktif(e.target.checked)}
                  />
                </Form.Group>

                <div className="d-flex gap-2">
                  <Button
                    type="submit"
                    variant={isEditing ? "primary" : "success"}
                  >
                    {isEditing ? "Simpan Perubahan" : "Tambah Produk"}
                  </Button>
                  {isEditing && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={resetForm}
                    >
                      Batal
                    </Button>
                  )}
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={7}>
          <Card>
            <Card.Header as="h5">Daftar Produk</Card.Header>
            <Card.Body className="p-0">
              <Table striped bordered hover responsive className="mb-0">
                <thead>
                  <tr>
                    <th style={{ width: 60 }} className="text-center">
                      #
                    </th>
                    <th>Nama</th>
                    <th>Harga</th>
                    <th>Kategori</th>
                    <th className="text-center">Stok</th>
                    <th className="text-center">Status</th>
                    <th style={{ width: 180 }} className="text-center">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center py-4 text-muted">
                        Belum ada data Produk.
                      </td>
                    </tr>
                  ) : (
                    products.map((product, idx) => (
                      <tr key={product.id}>
                        <td className="text-center">{idx + 1}</td>
                        <td>
                          {product.name}
                          <div className="text-muted small">
                            {product.description?.substring(0, 50)}...
                          </div>
                        </td>
                        <td className="text-end">
                          {new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            minimumFractionDigits: 0,
                          }).format(product.harga)}
                        </td>
                        <td>{product.kategori}</td>
                        <td className="text-center">{product.stok}</td>
                        <td className="text-center">
                          {product.produkAktif ? (
                            <span className="badge bg-success">Aktif</span>
                          ) : (
                            <span className="badge bg-secondary">Nonaktif</span>
                          )}
                        </td>
                        <td className="text-center">
                          <div className="d-flex justify-content-center gap-2">
                            <Button
                              size="sm"
                              variant="warning"
                              onClick={() => handleEdit(product)}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleDelete(product.id)}
                            >
                              Hapus
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <ToastContainer position="top-end" className="p-3">
        <Toast
          onClose={() => setShowToast(false)}
          show={showToast}
          delay={3000}
          autohide
          bg={toastVariant}
        >
          <Toast.Header closeButton>
            <strong className="me-auto">Notifikasi</strong>
            <small>Baru saja</small>
          </Toast.Header>
          <Toast.Body className={toastVariant === "danger" ? "text-white" : ""}>
            {toastMessage}
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </Container>
  );
}
