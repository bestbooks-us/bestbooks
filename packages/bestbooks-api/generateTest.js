"use strict"

const {
  rpcServer,
} = require('./index.js');


const fs = require('fs');
const path = require('path');

// List of method names
const methods = Object.keys(rpcServer.nameToMethodDictionary || []);

 
// Directory to save .test.js files
const testDirectory = './test';

if (!fs.existsSync(testDirectory)) {
  fs.mkdirSync(testDirectory);
}

let index = 1;
// Generate a [METHOD_NAME].test.js file for each JSON-RPC method
methods.forEach(method => {
  const filePath = path.join(testDirectory, `${index}-${method}.test.js`);
  index++;
  if (!fs.existsSync(filePath)) {
    const content = `
'use strict';
const assert = require('assert');
const axios = require('axios');
const {
  rpcServer,
  start_server,
  stop_server
} = require('../index');

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

const host = '127.0.0.1';
const port = 3000; // Adjust the port as necessary

describe('Testing RPC method: ${method}', () => {
  let date, dateString;
  const endpoint = 'http://' + host + ':' + port + '/';
  const jsonRpcRequest = {
      jsonrpc: '2.0',
      method: '${method}',
      params: [], // Add appropriate parameters for the method
      id: 1
  };

  before(async()=>{
    date = new Date().toISOString().split("T")[0];
    dateString = new Date().toDateString();
    await start_server(host, port);
  })

  beforeEach(async function() {
    await delay(1000); // Delay of 1 second before each test
  });

  after(async()=>{
    await stop_server();
  })

  it('should verify rpcServer is running', () => {
    assert.ok(rpcServer, 'rpcServer should be defined');
  });

  it('should verify ${method} JSON-RPC method does exist', () => {
    assert.ok(rpcServer.nameToMethodDictionary.hasOwnProperty('${method}'), '${method} method should exist in rpcServer');
  });

  // TODO: add specific test case verification for the ${method} method
  it('should return a valid response from ${method}', async () => {
    const response = await axios.post(endpoint, jsonRpcRequest);
    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.data.jsonrpc, '2.0');
    assert.strictEqual(response.data.id, 1);
    assert.strictEqual(response.data.result.success, true);
    // Add more specific assertions based on expected response
  });

  it('should fail gracefully when params are invalid', async function () {
    const badRequest = { ...jsonRpcRequest, params: ['unexpected'] };
    const response = await axios.post(endpoint, badRequest);
    
    // Assuming your implementation handles param validation and returns a failure result
    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.data.jsonrpc, '2.0');
    assert.strictEqual(response.data.id, 1);
    assert.strictEqual(response.data.result.success, false);
  });
});`;
    
      fs.writeFileSync(filePath, content.trim());
      console.log(`Created: ${filePath}`);    
  } else {
    console.log(`Exists: ${filePath}`)
  }
});

