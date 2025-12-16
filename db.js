let db;

// 1. 打开数据库（名字叫 MyNotesDB，版本号 1）
const request = indexedDB.open("MyNotesDB", 1);

// 2. 如果是第一次打开，就新建一张“表”（ObjectStore）
request.onupgradeneeded = function(event) {
  db = event.target.result;
  // 建表：名字叫 notes，主键是 id (自动生成)
  const objectStore = db.createObjectStore("notes", { keyPath: "id", autoIncrement: true });
  // 给“内容”建个索引，方便以后查找
  objectStore.createIndex("content", "content", { unique: false });
  console.log("数据库和表创建成功！");
};

// 3. 打开成功后
request.onsuccess = function(event) {
  db = event.target.result;
  console.log("数据库连接成功！");
  
  // ★★★ 加了这一句：一连上数据库，马上把笔记读出来！ ★★★
  displayNotes();
};

// 4. 打开失败
request.onerror = function(event) {
  console.log("数据库打开报错：", event.target.errorCode);
};
// 5. 获取网页上的按钮和输入框
const btn = document.getElementById('saveBtn');
const input = document.getElementById('noteInput');

// 6. 监听点击事件：一点按钮就开始存数据
btn.addEventListener('click', function() {
  const text = input.value;
  
  // 如果没写字，就不存
  if (!text) {
    alert("请先写点东西！");
    return;
  }

  // --- 核心步骤：开启数据库事务 ---
  // 1. 申请一个“读写”权限的事务
  const transaction = db.transaction(["notes"], "readwrite");
  
  // 2. 拿到“notes”这张表
  const objectStore = transaction.objectStore("notes");
  
  // 3. 把数据加进去 (存一个对象，包含内容和时间)
  const request = objectStore.add({ content: text, date: new Date() });

  // 4. 监听结果
  request.onsuccess = function() {
    console.log("写入成功！内容是：" + text);
    input.value = ''; // 清空输入框，方便下次写
    alert("保存成功！"); 
  };
  
  request.onerror = function() {
    console.log("写入失败");
  };
});
// 7. 定义一个函数：专门用来读取并显示笔记 (升级版)
function displayNotes() {
  const list = document.getElementById('noteList');
  list.innerHTML = ""; // 清空列表

  const objectStore = db.transaction("notes").objectStore("notes");

  objectStore.openCursor().onsuccess = function(event) {
    const cursor = event.target.result;

    if (cursor) {
      const li = document.createElement('li');
      // 拿到这条笔记的“身份证号”
      const noteId = cursor.value.id;

      // 显示内容
      li.textContent = cursor.value.date.toLocaleString() + " - " + cursor.value.content + " ";

      // --- 新增：造一个删除按钮 ---
      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = "❌"; // 按钮上的字（或者图标）
      
      // 监听点击：一旦点击，就喊 deleteNote 函数来干活
      deleteBtn.onclick = function() {
        deleteNote(noteId);
      };

      li.appendChild(deleteBtn);
      list.appendChild(li);

      cursor.continue();
    }
  };
}
// 8. 定义删除函数：根据 ID 删除笔记
function deleteNote(id) {
  // 开启读写事务
  const transaction = db.transaction(["notes"], "readwrite");
  const objectStore = transaction.objectStore("notes");

  // 发出删除指令
  const request = objectStore.delete(id);

  // 监听结果
  request.onsuccess = function() {
    console.log("删除成功，ID: " + id);
    
    // ★★★ 关键一步：删完之后，重新画一遍列表 ★★★
    displayNotes();
  };
}