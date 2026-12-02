package com.MeowTech.tienda_backend.config;

import com.MeowTech.tienda_backend.model.*;
import com.MeowTech.tienda_backend.repository.AdminUserRepository;
import com.MeowTech.tienda_backend.repository.BrandRepository;
import com.MeowTech.tienda_backend.repository.CategoryRepository;
import com.MeowTech.tienda_backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;
    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.username}")
    private String adminUsername;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Value("${app.seed.sample-products:false}")
    private boolean seedSampleProducts;

    @Override
    public void run(String... args) {
        // El catálogo inicial solo se crea en una base completamente nueva.
        // Así, lo que borres desde el panel no vuelve a aparecer al reiniciar.
        boolean emptyCatalog = categoryRepository.count() == 0
                && brandRepository.count() == 0
                && productRepository.count() == 0;

        if (emptyCatalog) {
            createCategories();
            createBrands();
            log.info("Catálogo inicial creado (categorías y marcas).");

            if (seedSampleProducts) {
                createSampleProducts();
                log.info("Productos de ejemplo creados.");
            }
        }

        if (adminUserRepository.count() == 0) {
            createAdmin();
            log.info("Administrador inicial creado: usuario '{}'.", adminUsername);
        }
    }

    private void createAdmin() {
        AdminUser admin = new AdminUser();
        admin.setUsername(adminUsername);
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRole(Role.ADMIN);
        adminUserRepository.save(admin);
    }

    private void createCategories() {
        category("Monitores", "monitores", null);
        category("Celulares", "celulares", null);
        category("Tablets", "tablets", null);
        category("TV", "tv", null);
        category("Soportes para TV", "soportes-tv", null);
        category("Periféricos", "perifericos", null);
        category("Bocinas", "bocinas", null);

        Category componentes = category("Componentes PC", "componentes-pc", null);
        category("Tarjetas gráficas", "tarjetas-graficas", componentes);
        category("Memoria RAM", "memoria-ram", componentes);
    }

    private void createBrands() {
        brand("Samsung");
        brand("LG");
        brand("Logitech");
        brand("Xiaomi");
    }

    private void createSampleProducts() {
        Category monitores = categoryRepository.findBySlug("monitores").orElseThrow();
        Category celulares = categoryRepository.findBySlug("celulares").orElseThrow();
        Brand lg = brandRepository.findByName("LG").orElseThrow();
        Brand samsung = brandRepository.findByName("Samsung").orElseThrow();

        // Producto 1: Monitor
        Product monitor = product("Monitor Gamer 27\" 144Hz", "monitor-gamer-27-144hz",
                "Monitor ideal para gaming y trabajo.", "249.99", monitores, lg);
        addImage(monitor, "https://placehold.co/600x400?text=Monitor+1", true, 0);
        addImage(monitor, "https://placehold.co/600x400?text=Monitor+2", false, 1);
        addSpec(monitor, "Pantalla", "27 pulgadas");
        addSpec(monitor, "Frecuencia", "144Hz");
        addSpec(monitor, "Resolución", "2560x1440");
        addOption(monitor, OptionType.COLOR, "Negro", "#000000");
        productRepository.save(monitor);

        // Producto 2: Celular
        Product celular = product("Galaxy A55", "galaxy-a55",
                "Celular de gama media con gran batería.", "399.00", celulares, samsung);
        celular.setFeatured(true);
        addImage(celular, "https://placehold.co/600x400?text=Galaxy", true, 0);
        addSpec(celular, "RAM", "8GB");
        addSpec(celular, "Cámara", "50MP");
        addOption(celular, OptionType.COLOR, "Azul", "#1E3A8A");
        addOption(celular, OptionType.COLOR, "Negro", "#000000");
        addOption(celular, OptionType.STORAGE, "128GB", null);
        addOption(celular, OptionType.STORAGE, "256GB", null);
        productRepository.save(celular);
    }

    private Category category(String name, String slug, Category parent) {
        Category c = new Category();
        c.setName(name);
        c.setSlug(slug);
        c.setParent(parent);
        return categoryRepository.save(c);
    }

    private Brand brand(String name) {
        Brand b = new Brand();
        b.setName(name);
        return brandRepository.save(b);
    }

    private Product product(String name, String slug, String description,
                            String price, Category category, Brand brand) {
        Product p = new Product();
        p.setName(name);
        p.setSlug(slug);
        p.setDescription(description);
        p.setPrice(new BigDecimal(price));
        p.setCategory(category);
        p.setBrand(brand);
        return p;
    }

    private void addImage(Product p, String url, boolean main, int position) {
        ProductImage image = new ProductImage();
        image.setUrl(url);
        image.setMain(main);
        image.setPosition(position);
        image.setProduct(p);
        p.getImages().add(image);
    }

    private void addSpec(Product p, String label, String value) {
        ProductSpec spec = new ProductSpec();
        spec.setLabel(label);
        spec.setValue(value);
        spec.setProduct(p);
        p.getSpecs().add(spec);
    }

    private void addOption(Product p, OptionType type, String value, String hexColor) {
        ProductOption option = new ProductOption();
        option.setType(type);
        option.setValue(value);
        option.setHexColor(hexColor);
        option.setProduct(p);
        p.getOptions().add(option);
    }
}