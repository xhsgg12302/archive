import { GIFLoader } from './gifloader'

const matchesSelector = Element.prototype.matches || Element.prototype.webkitMatchesSelector || Element.prototype.msMatchesSelector

const defaultOptions = {
  mode: 'hover',
  controls: 'true',
  // overlayColor: 'rgba(255, 255, 255, 0.7)',
  overlayColor: 'rgba(255, 255, 255, 0.5)',
  // iconColor: 'rgba(45, 140, 240, 0.8)',
  iconColor: 'rgb(225, 35, 52, 0.8)',
  playIcon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M256 8C119 8 8 119 8 256s111 248 248 248 248-111 248-248S393 8 256 8zm115.7 272l-176 101c-15.8 8.8-35.7-2.5-35.7-21V152c0-18.4 19.8-29.8 35.7-21l176 107c16.4 9.2 16.4 32.9 0 42z"/></svg>',
  pauseIcon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path d="M144 479H48c-26.5 0-48-21.5-48-48V79c0-26.5 21.5-48 48-48h96c26.5 0 48 21.5 48 48v352c0 26.5-21.5 48-48 48zm304-48V79c0-26.5-21.5-48-48-48h-96c-26.5 0-48 21.5-48 48v352c0 26.5 21.5 48 48 48h96c26.5 0 48-21.5 48-48z"/></svg>',
  prevIcon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M11.5 280.6l192 160c20.6 17.2 52.5 2.8 52.5-24.6V96c0-27.4-31.9-41.8-52.5-24.6l-192 160c-15.3 12.8-15.3 36.4 0 49.2zm256 0l192 160c20.6 17.2 52.5 2.8 52.5-24.6V96c0-27.4-31.9-41.8-52.5-24.6l-192 160c-15.3 12.8-15.3 36.4 0 49.2z"/></svg>',
  nextIcon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M500.5 231.4l-192-160C287.9 54.3 256 68.6 256 96v320c0 27.4 31.9 41.8 52.5 24.6l192-160c15.3-12.8 15.3-36.4 0-49.2zm-256 0l-192-160C31.9 54.3 0 68.6 0 96v320c0 27.4 31.9 41.8 52.5 24.6l192-160c15.3-12.8 15.3-36.4 0-49.2z"/></svg>',
  errorIcon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><path d="M569.517 440.013C587.975 472.007 564.806 512 527.94 512H48.054c-36.937 0-59.999-40.055-41.577-71.987L246.423 23.985c18.467-32.009 64.72-31.951 83.154 0l239.94 416.028zM288 354c-25.405 0-46 20.595-46 46s20.595 46 46 46 46-20.595 46-46-20.595-46-46-46zm-43.673-165.346l7.418 136c.347 6.364 5.609 11.346 11.982 11.346h48.546c6.373 0 11.635-4.982 11.982-11.346l7.418-136c.375-6.874-5.098-12.654-11.982-12.654h-63.383c-6.884 0-12.356 5.78-11.981 12.654z"/></svg>',
  errorText: "Error loading image",
  errorTextColor: "rgb(150, 150, 150)",
  spinnerTrackColor: 'rgba(45, 140, 240, .3)',
  spinnerBarColor: 'rgb(45, 140, 240)',
  loadingWidth: '300px',
  loadingHeight: '200px',
}

export function install() {
  let allElements = Array.apply(null, document.querySelectorAll('.book-page img:not(.emoji):not([alt="data-gifcontrol-disabled"])'))
  let elms = allElements.filter(elm => elm.src.includes('.gif') && !elm.title.includes("-gifcontrol-disabled"))
  elms = elms.filter(elm => matchesSelector.call(elm, 'a img') === false)
  elms.forEach(elm => {
    var source = elm.src
    var radio = 0.8
    if(elm.attributes && elm.attributes.width && elm.attributes.width.nodeValue) radio = parseFloat(elm.attributes.width.nodeValue) / 100

    // update by 12302
    var paragraphParentNode = elm.parentNode;
    var clearfixDivExists = paragraphParentNode.querySelector('div.clearfix');
    // 如果不存在则插入
    if (!clearfixDivExists) {
      var newDiv = document.createElement('div');
      newDiv.className = 'clearfix';
      paragraphParentNode.appendChild(newDiv);
    }

    let options = Object.assign({}, defaultOptions, {}, parseOptions(elm.title))


    var container = document.createElement('div')
    container.classList.add('gifcontrol-canvas')
    container.classList.add('gifcontrol-loading')
    container.style.fill = options.iconColor
    container.style.stroke = options.iconColor
    container.style.width = options.loadingWidth
    container.style.height = options.loadingHeight
    container.style.maxWidth = "100%"
    if (options.mode === 'click') {
      container.style.cursor = 'pointer'
    }

    var loadingDiv = document.createElement('div')
    loadingDiv.classList.add('gifcontrol-loading-element')
    loadingDiv.style.backgroundColor = options.overlayColor
    var loadingSpinner = document.createElement('div')
    loadingSpinner.classList.add('gifcontrol-loading-spinner')
    loadingSpinner.style.borderColor = options.spinnerTrackColor
    loadingSpinner.style.borderTopColor = options.spinnerBarColor
    loadingDiv.appendChild(loadingSpinner)

    var controlsDiv = document.createElement('div')
    controlsDiv.classList.add('gifcontrol-controls-element')
    controlsDiv.style.backgroundColor = options.overlayColor
    controlsDiv.innerHTML = options.playIcon

    var errorDiv = document.createElement('div')
    errorDiv.style.backgroundColor = options.overlayColor
    errorDiv.classList.add('gifcontrol-error-element')
    errorDiv.style.color = options.errorTextColor
    errorDiv.innerHTML = `${options.errorIcon} <div class="gifcontrol-errortext">${options.errorText}</div>`

    var canvas = document.createElement('canvas')
    canvas.style.maxWidth = "100%"

    container.appendChild(canvas)
    container.appendChild(controlsDiv)
    container.appendChild(loadingDiv)
    container.appendChild(errorDiv)

    elm.parentNode.replaceChild(container, elm)

    let loader = new GIFLoader()

    // 控制栏：-gifcontrol-controls=true 启用，由控制栏接管播放/暂停/步进
    let controls = options.controls === 'true' ? buildControlBar(options, container, loader) : null
    if (controls) {
      container.classList.add('gifcontrol-has-controlbar')
    }

    loader.imageLoaded = function () {
      container.classList.remove('gifcontrol-loading')
      container.classList.add('gifcontrol-success')
      let widthValue = loader.animator.width * radio
      container.style.width = widthValue + 'px'
      container.style.height = 'auto'
      if (controls) {
        // firstFrameRender 已画好第 0 帧但把 frameIndex 推进到了 1，归位保持帧号与画面一致
        loader.animator.frameIndex = 0
        loader.animator.renderedIndex = 0
        // 每渲染一帧就刷新帧号，播放时输入框实时跟随
        var baseOnFrame = loader.animator.onFrame
        loader.animator.onFrame = function (frame, i) {
          baseOnFrame.call(this, frame, i)
          loader.animator.renderedIndex = i
          controls.updateFrameLabel()
        }
        controls.updatePlayIcon()
        controls.updateFrameLabel()
      }
    }
    loader.imageError = function (error) {
      container.classList.remove('gifcontrol-loading')
      container.classList.add('gifcontrol-error')
    }
    loader.load(source, canvas)

    if (controls) {
      // 点击画面/中心图标播放暂停；落在控制栏上的点击一律忽略
      container.onclick = function (e) {
        if (e.target && e.target.closest && e.target.closest('.gifcontrol-controlbar')) return
        if (!loader.loaded) return
        if (loader.animator.running) {
          loader.animator.stop()
          container.classList.remove('gifcontrol-playing')
          controls.updateFrameLabel()
        } else {
          container.classList.add('gifcontrol-playing')
          container.classList.add('gifcontrol-started')
          loader.animator.start()
        }
        controls.updatePlayIcon()
      }
    } else {
      container.onmouseenter = function () {
        if (loader.loaded && options.mode !== 'click') {
          container.classList.add('gifcontrol-playing')
          loader.animator.start()
        }
      }

      container.onmouseleave = function () {
        if (loader.loaded && options.mode !== 'click') {
          container.classList.remove('gifcontrol-playing')
          loader.animator.stop()
        }
      }

      container.onclick = function () {
        if (loader.loaded && options.mode === 'click') {
          if (loader.animator.running) {
            container.classList.remove('gifcontrol-playing')
            loader.animator.stop()
          } else {
            container.classList.add('gifcontrol-playing')
            loader.animator.start()
          }
        }
      }
    }
  })

  let fixElements = allElements.filter(elm => elm.title.includes("-gifcontrol-disabled;"))
  fixElements.forEach(elm => {
    elm.title = elm.title.replace(optionsMatch, '')
  })
}

function buildControlBar(options, container, loader) {
  var controlBar = document.createElement('div')
  controlBar.classList.add('gifcontrol-controlbar')

  var prevBtn = document.createElement('button')
  prevBtn.type = 'button'
  prevBtn.className = 'gifcontrol-btn'
  prevBtn.innerHTML = options.prevIcon
  prevBtn.title = '上一帧'

  var playBtn = document.createElement('button')
  playBtn.type = 'button'
  playBtn.className = 'gifcontrol-btn'
  playBtn.innerHTML = options.playIcon
  playBtn.title = '播放/暂停'

  var nextBtn = document.createElement('button')
  nextBtn.type = 'button'
  nextBtn.className = 'gifcontrol-btn'
  nextBtn.innerHTML = options.nextIcon
  nextBtn.title = '下一帧'

  var frameInput = document.createElement('input')
  frameInput.type = 'number'
  frameInput.min = 1
  frameInput.className = 'gifcontrol-frameinput'

  var frameTotal = document.createElement('span')
  frameTotal.className = 'gifcontrol-frametotal'

  controlBar.appendChild(prevBtn)
  controlBar.appendChild(playBtn)
  controlBar.appendChild(nextBtn)
  controlBar.appendChild(frameInput)
  controlBar.appendChild(frameTotal)
  // 阻止点击控制栏空白处冒泡到容器，避免误触发播放/暂停
  controlBar.onclick = function (e) {
    e.stopPropagation()
  }
  container.appendChild(controlBar)

  var editing = false

  function updatePlayIcon() {
    playBtn.innerHTML = loader.animator && loader.animator.running ? options.pauseIcon : options.playIcon
  }

  function updateFrameLabel() {
    if (!loader.animator) return
    var total = loader.animator.frames.length
    var idx = loader.animator.renderedIndex
    if (idx == null) idx = loader.animator.frameIndex
    frameInput.max = total
    frameTotal.textContent = '/' + total
    if (!editing) frameInput.value = idx + 1
  }

  frameInput.onfocus = function () {
    editing = true
    frameInput.select()
  }
  frameInput.onblur = function () {
    editing = false
    updateFrameLabel()
  }
  frameInput.onkeydown = function (e) {
    e.stopPropagation()
    if (e.key !== 'Enter') return
    e.preventDefault()
    if (!loader.loaded) return
    var v = parseInt(frameInput.value, 10)
    if (!isNaN(v)) {
      var total = loader.animator.frames.length
      v = Math.min(Math.max(v, 1), total) - 1
      loader.animator.stop()
      loader.animator.renderFrame(v)
      container.classList.add('gifcontrol-playing')
      container.classList.add('gifcontrol-started')
      loader.animator.start()
      updatePlayIcon()
      updateFrameLabel()
    }
    frameInput.blur()
  }

  playBtn.onclick = function (e) {
    e.stopPropagation()
    if (!loader.loaded) return
    if (loader.animator.running) {
      loader.animator.stop()
      container.classList.remove('gifcontrol-playing')
      updateFrameLabel()
    } else {
      container.classList.add('gifcontrol-playing')
      container.classList.add('gifcontrol-started')
      loader.animator.start()
    }
    updatePlayIcon()
  }

  prevBtn.onclick = function (e) {
    e.stopPropagation()
    if (!loader.loaded) return
    loader.animator.stop()
    container.classList.remove('gifcontrol-playing')
    loader.animator.renderFrame(loader.animator.renderedIndex - 1)
    updatePlayIcon()
    updateFrameLabel()
  }

  nextBtn.onclick = function (e) {
    e.stopPropagation()
    if (!loader.loaded) return
    loader.animator.stop()
    container.classList.remove('gifcontrol-playing')
    loader.animator.renderFrame(loader.animator.renderedIndex + 1)
    updatePlayIcon()
    updateFrameLabel()
  }

  return { updatePlayIcon, updateFrameLabel }
}

let optionsMatch = /-gifcontrol-.*?;/mg

function parseOptions(str) {
  var options = {}
  let opts = str.match(optionsMatch)
  if (opts) {
    opts.forEach(opt => {
      var parts = opt.split(/=(.+)/, 2)
      if (parts.length == 2) {
        var optionName = parts[0].replace('-gifcontrol-', '')
        var optionValue = parts[1].slice(0, -1)
        options[optionName] = optionValue
        // console.log(`${optionName} = ${optionValue}`)
      }
    })
  }
  return options
}