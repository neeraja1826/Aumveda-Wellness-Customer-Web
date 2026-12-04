import ProductCard
    from "./ProductCard";


import "../../styles/products-grid.css";


function ProductGrid({

    products = [],
    disablePastel = false,

}) {

    return (

        <div
            className="products-grid"
        >

            {
                products.map(
                    (product, index) => (

                        <ProductCard
                            key={
                                product.id
                            }

                            product={
                                product
                            }

                            index={index}

                            disablePastel={disablePastel}
                        />

                    )
                )
            }

        </div>

    );

}


export default ProductGrid;