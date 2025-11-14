# Digital Products & Wallet Modules for Medusa v2

This comprehensive implementation extends Medusa v2 with configurable product types, digital product management, and a virtual wallet system.

## Features

### 1. Product Type Configuration Module
- **Dynamic Product Types**: Create custom product types with configurable schemas
- **Flexible Fields**: Define custom fields with validation rules and UI components
- **No Database Migrations**: Store configuration in metadata to avoid schema changes
- **Auto-generated Forms**: Dynamic form rendering based on product type configuration

### 2. Digital Product Module
- **Multiple Product Types**: Support for Steam keys, offline accounts, pre-orders, DLCs, subscriptions, and bundles
- **Inventory Management**: Track digital keys with status (available, assigned, used, expired)
- **Auto-assignment**: Automatically assign keys when orders are paid
- **Secure Reveal**: Secure key reveal system with activation instructions
- **Bulk Operations**: Bulk upload and management of digital keys

### 3. Wallet/Coins Module
- **Virtual Currency**: Customer wallet system with coin/top-up functionality
- **Transaction Management**: Complete transaction history and balance tracking
- **Hybrid Payments**: Support for combined wallet + currency payments
- **Admin Controls**: Full admin dashboard for wallet management

### 4. Admin Dashboard
- **Product Type Management**: UI for creating and managing product type configurations
- **Digital Product Management**: Complete digital product and key management interface
- **Wallet Administration**: Customer wallet management and transaction history
- **Product Widgets**: Enhanced product details page with digital product configuration
- **Real-time Events**: Event tracking dashboard for digital fulfillment

### 5. Workflows & Events
- **Digital Fulfillment Workflow**: Automated digital product fulfillment process
- **Hybrid Payment Workflow**: Combined wallet and currency payment processing
- **Event-driven Architecture**: Hooks for key assignment, wallet transactions, and more

## Installation

### 1. Install Modules

```bash
# Navigate to your Medusa project
cd your-medusa-project

# Copy the modules to your project
cp -r /path/to/modules/product-type-config ./src/modules/
cp -r /path/to/modules/digital-product ./src/modules/
cp -r /path/to/modules/wallet ./src/modules/
cp -r /path/to/modules/link-modules ./src/modules/
```

### 2. Install Dependencies

```bash
# Install required dependencies
npm install @medusajs/medusa @medusajs/ui @medusajs/icons
npm install @tanstack/react-query react-router-dom
```

### 3. Configure Modules

Update your `medusa-config.js`:

```javascript
import { defineConfig } from "@medusajs/medusa"

export default defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
    },
  },
  modules: [
    {
      resolve: "@medusajs/product",
      options: {},
    },
    {
      resolve: "./src/modules/product-type-config",
      options: {
        enableDynamicSchemas: true,
        defaultFieldTypes: ["text", "number", "boolean", "select", "date"],
      },
    },
    {
      resolve: "./src/modules/digital-product",
      options: {
        enableAutoAssignment: true,
        keyExpirationDays: 365,
        supportedKeyTypes: ["license_key", "activation_code", "account_credentials", "download_link"],
      },
    },
    {
      resolve: "./src/modules/wallet",
      options: {
        defaultCurrency: "USD",
        enableNegativeBalance: false,
        transactionLogging: true,
      },
    },
  ],
})
```

### 4. Run Migrations

```bash
# Generate and run migrations for each module
cd src/modules/product-type-config
npm run migration:initial
npm run migration:up

cd ../digital-product
npm run migration:initial
npm run migration:up

cd ../wallet
npm run migration:initial
npm run migration:up
```

### 5. Build Modules

```bash
# Build all modules
cd src/modules/product-type-config && npm run build
cd ../digital-product && npm run build
cd ../wallet && npm run build
```

## Usage

### Product Type Configuration

1. **Create Product Type**:
   ```javascript
   const productTypeConfig = await productTypeConfigService.createProductTypeConfigs([{
     name: "Steam Game",
     handle: "steam-game",
     description: "Digital games delivered as Steam keys",
     schema_definition: {
       fields: [
         {
           name: "platform",
           type: "text",
           label: "Platform",
           required: true,
           validation: { options: ["Steam", "Epic Games", "GOG"] }
         },
         {
           name: "region",
           type: "select",
           label: "Region",
           required: true,
           validation: { options: ["Global", "US", "EU", "Asia"] }
         }
       ]
     },
     ui_components: {
       components: {
         platform: { component: "select", props: { placeholder: "Select platform" } },
         region: { component: "select", props: { placeholder: "Select region" } }
       }
     },
     validation_rules: {
       platform: { required: true },
       region: { required: true }
     }
   }])
   ```

2. **Use in Product Creation**:
   ```javascript
   const product = await productService.createProducts([{
     title: "Cyberpunk 2077",
     type_id: productTypeConfig.id,
     metadata: {
       platform: "Steam",
       region: "Global",
       // Custom fields are stored in metadata
     }
   }])
   ```

### Digital Product Management

1. **Create Digital Product**:
   ```javascript
   const digitalProduct = await digitalProductService.createDigitalProducts([{
     product_id: "prod_123",
     product_variant_id: "variant_456",
     type: "steam_key",
     fulfillment_type: "instant",
     auto_assign: true,
     activation_instructions: "1. Open Steam client\n2. Click 'Activate a Product'\n3. Enter the key"
   }])
   ```

2. **Add Digital Keys**:
   ```javascript
   await digitalProductService.bulkUploadKeys(digitalProductId, [
     { key_value: "ABCD-EFGH-IJKL-MNOP", key_type: "license_key" },
     { key_value: "QRST-UVWX-YZAB-CDEF", key_type: "license_key" }
   ])
   ```

3. **Assign Key to Order**:
   ```javascript
   const assignedKey = await digitalProductService.assignKeyToOrder(
     digitalProductId,
     "order_123",
     "order_item_456",
     "customer_789"
   )
   ```

### Wallet Management

1. **Get or Create Customer Wallet**:
   ```javascript
   const wallet = await walletService.getOrCreateWallet(
     "customer_123",
     "USD"
   )
   ```

2. **Top-up Wallet**:
   ```javascript
   const transaction = await walletService.topUpWallet({
     wallet_id: wallet.id,
     amount: 5000, // $50.00 in cents
     payment_id: "pay_123",
     description: "Wallet top-up"
   })
   ```

3. **Process Wallet Payment**:
   ```javascript
   const payment = await walletService.processWalletPayment({
     wallet_id: wallet.id,
     order_id: "order_123",
     amount: 2500, // $25.00 in cents
     description: "Payment for order #123"
   })
   ```

### Admin Dashboard Routes

- **Product Type Configuration**: `/admin/product-type-config`
- **Digital Products**: `/admin/digital-products`
- **Wallet Management**: `/admin/wallet`
- **Digital Keys Management**: `/admin/digital-products/:id/keys`
- **Wallet Transactions**: `/admin/wallet/:id/transactions`

### Event Handling

The modules emit events that can be subscribed to:

```javascript
// Digital product events
'digital-product.key-assigned'
'digital-product.key-used'
'digital-product.key-revealed'

// Wallet events
'wallet.top-up-completed'
'wallet.transaction-created'
'wallet.payment-processed'
'wallet.refund-processed'
```

## API Endpoints

### Product Type Configuration
- `GET /admin/product-type-configs` - List product type configurations
- `POST /admin/product-type-configs` - Create product type configuration
- `PUT /admin/product-type-configs/:id` - Update product type configuration
- `DELETE /admin/product-type-configs/:id` - Delete product type configuration

### Digital Products
- `GET /admin/digital-products` - List digital products
- `POST /admin/digital-products` - Create digital product
- `PUT /admin/digital-products/:id` - Update digital product
- `DELETE /admin/digital-products/:id` - Delete digital product
- `GET /admin/digital-products/:id/keys` - List digital keys for product
- `POST /admin/digital-products/:id/keys` - Add digital keys
- `DELETE /admin/digital-keys/:id` - Delete digital key

### Wallet
- `GET /admin/wallets` - List customer wallets
- `POST /admin/wallets` - Create wallet
- `GET /admin/wallets/:id/transactions` - List wallet transactions
- `POST /admin/wallets/:id/adjust` - Adjust wallet balance
- `POST /admin/wallets/:id/top-up` - Top-up wallet

## Configuration Options

### Product Type Config Module
- `enableDynamicSchemas`: Enable dynamic schema generation
- `defaultFieldTypes`: Default field types available

### Digital Product Module
- `enableAutoAssignment`: Enable automatic key assignment
- `keyExpirationDays`: Default key expiration in days
- `supportedKeyTypes`: List of supported key types

### Wallet Module
- `defaultCurrency`: Default wallet currency
- `enableNegativeBalance`: Allow negative balances
- `transactionLogging`: Enable detailed transaction logging

## Security Considerations

1. **Key Encryption**: Digital keys are stored encrypted in the database
2. **Access Control**: Admin routes require authentication and authorization
3. **Rate Limiting**: API endpoints include rate limiting
4. **Audit Logging**: All wallet transactions are logged for audit purposes

## Performance Optimization

1. **Database Indexing**: Proper indexes on frequently queried fields
2. **Caching**: Wallet balances and product configurations are cached
3. **Batch Operations**: Support for bulk key upload and operations
4. **Lazy Loading**: Admin components use lazy loading for large datasets

## Contributing

1. Follow Medusa v2 module development patterns
2. Include comprehensive tests for new features
3. Update documentation for API changes
4. Ensure backwards compatibility when possible

## Support

For support and questions:
- Check the Medusa documentation
- Review the implementation examples
- Create issues in the project repository