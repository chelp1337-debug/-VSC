const fs = require('fs');
const readline = require('readline');

const FILE_NAME = 'shopping.json';


const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});


function loadShoppingList() {
    try {
        if (fs.existsSync(FILE_NAME)) {
            const data = fs.readFileSync(FILE_NAME, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.log('Ошибка при загрузке файла:', error.message);
    }
    return [];
}


function saveShoppingList(list) {
    try {
        fs.writeFileSync(FILE_NAME, JSON.stringify(list, null, 2));
        return true;
    } catch (error) {
        console.log('Ошибка при сохранении:', error.message);
        return false;
    }
}


function addItem(list) {
    rl.question('Введите название товара: ', (name) => {
        if (!name.trim()) {
            console.log('❌ Название товара не может быть пустым!\n');
            showMenu(list);
            return;
        }
        
        const newItem = {
            id: Date.now(),
            name: name.trim(),
            purchased: false,
            createdAt: new Date().toLocaleString()
        };
        
        list.push(newItem);
        saveShoppingList(list);
        console.log(`✅ Товар "${name}" добавлен в список!\n`);
        showMenu(list);
    });
}


function viewList(list) {
    if (list.length === 0) {
        console.log('📋 Список покупок пуст!\n');
    } else {
        console.log('\n========== СПИСОК ПОКУПОК ==========');
        const notPurchased = list.filter(item => !item.purchased);
        const purchased = list.filter(item => item.purchased);
        
        if (notPurchased.length > 0) {
            console.log('\n🟢 НЕ КУПЛЕНО:');
            notPurchased.forEach((item, index) => {
                console.log(`  ${index + 1}. [ ] ${item.name} (ID: ${item.id})`);
            });
        }
        
        if (purchased.length > 0) {
            console.log('\n✅ КУПЛЕНО:');
            purchased.forEach((item, index) => {
                console.log(`  ${index + 1}. [✓] ${item.name} (ID: ${item.id})`);
            });
        }
        console.log('\n=====================================\n');
    }
    showMenu(list);
}


function deleteItem(list) {
    if (list.length === 0) {
        console.log('📋 Список пуст, нечего удалять!\n');
        showMenu(list);
        return;
    }
    
    viewList(list);
    rl.question('Введите ID товара для удаления: ', (idInput) => {
        const id = parseInt(idInput);
        const index = list.findIndex(item => item.id === id);
        
        if (index === -1) {
            console.log('❌ Товар с таким ID не найден!\n');
        } else {
            const deletedItem = list.splice(index, 1)[0];
            saveShoppingList(list);
            console.log(`🗑️ Товар "${deletedItem.name}" удалён из списка!\n`);
        }
        showMenu(list);
    });
}


function markAsPurchased(list) {
    const notPurchased = list.filter(item => !item.purchased);
    
    if (notPurchased.length === 0) {
        console.log('✅ Все товары уже куплены!\n');
        showMenu(list);
        return;
    }
    
    console.log('\n🟢 Товары, которые можно отметить как купленные:');
    notPurchased.forEach(item => {
        console.log(`  ID: ${item.id} - ${item.name}`);
    });
    
    rl.question('\nВведите ID товара, который купили: ', (idInput) => {
        const id = parseInt(idInput);
        const item = list.find(item => item.id === id);
        
        if (!item) {
            console.log('❌ Товар с таким ID не найден!\n');
        } else if (item.purchased) {
            console.log('❌ Этот товар уже отмечен как купленный!\n');
        } else {
            item.purchased = true;
            saveShoppingList(list);
            console.log(`🎉 Отлично! "${item.name}" отмечен как купленный!\n`);
        }
        showMenu(list);
    });
}


function showMenu(list) {
    console.log('╔════════════════════════════════╗');
    console.log('║     📝 СПИСОК ПОКУПОК 📝       ║');
    console.log('╠════════════════════════════════╣');
    console.log('║  1. ➕ Добавить товар          ║');
    console.log('║  2. 👁️ Просмотреть список      ║');
    console.log('║  3. 🗑️ Удалить товар           ║');
    console.log('║  4. ✅ Отметить "куплено"      ║');
    console.log('║  5. 🚪 Выход                   ║');
    console.log('╚════════════════════════════════╝');
    
    rl.question('\nВыберите действие (1-5): ', (answer) => {
        switch(answer) {
            case '1':
                addItem(list);
                break;
            case '2':
                viewList(list);
                break;
            case '3':
                deleteItem(list);
                break;
            case '4':
                markAsPurchased(list);
                break;
            case '5':
                console.log('\n👋 До свидания! Список покупок сохранён.\n');
                rl.close();
                break;
            default:
                console.log('❌ Неверный выбор! Попробуйте снова.\n');
                showMenu(list);
        }
    });
}

console.log('\n🛒 ДОБРО ПОЖАЛОВАТЬ В КОНСОЛЬНЫЙ СПИСОК ПОКУПОК 🛒\n');
const shoppingList = loadShoppingList();
console.log(`📊 Загружено ${shoppingList.length} товаров\n`);
showMenu(shoppingList);